// This example creates a push-based OpenTelemetry metrics export integration for MongoDB Atlas using the L1 resources.
// Set the authType context to HEADER (with headerName and headerValue) or OAUTH2 (with oauthClientId and oauthTokenEndpoint).
import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import {
  CfnMetricIntegration,
  CfnMetricIntegrationPropsAggregationTemporality,
  CfnMetricIntegrationPropsAuthType,
  CfnMetricIntegrationPropsIntegrationType,
  CfnMetricIntegrationPropsMetricSelection,
  CfnMetricIntegrationPropsProviderType,
  Header,
  Oauth,
  OauthClientAuthMethod,
} from 'awscdk-resources-mongodbatlas';

interface AtlasStackProps {
  readonly projId: string;
  readonly profile: string;
  readonly authType: CfnMetricIntegrationPropsAuthType;
  readonly endpoint: string;
  readonly headers?: Header[];
  readonly oauth?: Oauth;
}

export class CdkTestingStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const atlasProps = this.getContextProps();

    const metricIntegration = new CfnMetricIntegration(this, 'MetricIntegration', {
      profile: atlasProps.profile,
      projectId: atlasProps.projId,
      integrationType: CfnMetricIntegrationPropsIntegrationType.OTEL,
      providerType: CfnMetricIntegrationPropsProviderType.CUSTOM,
      authType: atlasProps.authType,
      endpoint: atlasProps.endpoint,
      aggregationTemporality: CfnMetricIntegrationPropsAggregationTemporality.DELTA,
      metricSelection: [
        CfnMetricIntegrationPropsMetricSelection.MONGODB_METRICS,
        CfnMetricIntegrationPropsMetricSelection.HARDWARE_METRICS,
      ],
      headers: atlasProps.headers,
      oauth: atlasProps.oauth,
    });

    // PRIVATE_KEY_JWT relies on an Atlas-managed signing key. Register the
    // returned JWKS URL with your identity provider so it accepts the client
    // assertions Atlas signs.
    if (atlasProps.authType === CfnMetricIntegrationPropsAuthType.OAUTH2) {
      new cdk.CfnOutput(this, 'MetricIntegrationJwksUri', {
        value: metricIntegration.getAtt('Oauth.SigningKeyInfo.JwksUri').toString(),
      });
    }
  }

  getContextProps(): AtlasStackProps {
    const projId = this.node.tryGetContext('projId');
    if (!projId) {
      throw "No context value specified for projId. Please specify via the cdk context.";
    }
    const profile = this.node.tryGetContext('profile') ?? 'default';
    const endpoint = this.node.tryGetContext('endpoint');
    if (!endpoint) {
      throw "No context value specified for endpoint. Please specify via the cdk context.";
    }
    const authType = this.node.tryGetContext('authType');
    if (authType !== 'HEADER' && authType !== 'OAUTH2') {
      throw "Invalid or missing context value for authType. Please specify via the cdk context. Valid values: HEADER, OAUTH2";
    }

    let headers: Header[] | undefined;
    let oauth: Oauth | undefined;
    if (authType === 'HEADER') {
      const headerName = this.node.tryGetContext('headerName');
      if (!headerName) {
        throw "No context value specified for headerName. Please specify via the cdk context.";
      }
      const headerValue = this.node.tryGetContext('headerValue');
      if (!headerValue) {
        throw "No context value specified for headerValue. Please specify via the cdk context.";
      }
      headers = [{ name: headerName, value: headerValue }];
    } else {
      const clientId = this.node.tryGetContext('oauthClientId');
      if (!clientId) {
        throw "No context value specified for oauthClientId. Please specify via the cdk context.";
      }
      const tokenEndpoint = this.node.tryGetContext('oauthTokenEndpoint');
      if (!tokenEndpoint) {
        throw "No context value specified for oauthTokenEndpoint. Please specify via the cdk context.";
      }
      oauth = {
        clientAuthMethod: OauthClientAuthMethod.PRIVATE_KEY_JWT,
        clientId,
        tokenEndpoint,
      };
    }

    return {
      projId,
      profile,
      authType: authType === 'HEADER'
        ? CfnMetricIntegrationPropsAuthType.HEADER
        : CfnMetricIntegrationPropsAuthType.OAUTH2,
      endpoint,
      headers,
      oauth,
    };
  }
}
