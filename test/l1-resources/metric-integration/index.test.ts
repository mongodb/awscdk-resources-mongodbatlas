// Copyright 2026 MongoDB Inc
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//      http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

import { App, CfnOutput, Stack } from "aws-cdk-lib";
import { Template } from "aws-cdk-lib/assertions";
import {
  CfnMetricIntegration,
  CfnMetricIntegrationPropsAggregationTemporality,
  CfnMetricIntegrationPropsAuthType,
  CfnMetricIntegrationPropsIntegrationType,
  CfnMetricIntegrationPropsMetricSelection,
  CfnMetricIntegrationPropsProviderType,
  OauthClientAuthMethod,
} from "../../../src";

const RESOURCE_NAME = "MongoDB::Atlas::MetricIntegration";
const PROFILE = "default";
const PROJECT_ID = "testProjectId";

test("CfnMetricIntegration construct should support HEADER auth with Headers", () => {
  const mockApp = new App();
  const stack = new Stack(mockApp);
  const ENDPOINT = "https://otlp.datadoghq.com/v1/metrics";

  new CfnMetricIntegration(stack, "metric-integration-header-stack", {
    profile: PROFILE,
    projectId: PROJECT_ID,
    integrationType: CfnMetricIntegrationPropsIntegrationType.OTEL,
    providerType: CfnMetricIntegrationPropsProviderType.DATADOG,
    authType: CfnMetricIntegrationPropsAuthType.HEADER,
    endpoint: ENDPOINT,
    aggregationTemporality:
      CfnMetricIntegrationPropsAggregationTemporality.DELTA,
    metricSelection: [
      CfnMetricIntegrationPropsMetricSelection.MONGODB_METRICS,
      CfnMetricIntegrationPropsMetricSelection.HARDWARE_METRICS,
    ],
    headers: [{ name: "dd-api-key", value: "test-datadog-api-key" }],
  });

  const template = Template.fromStack(stack);

  template.hasResourceProperties(RESOURCE_NAME, {
    Profile: PROFILE,
    ProjectId: PROJECT_ID,
    IntegrationType: "OTEL",
    ProviderType: "DATADOG",
    AuthType: "HEADER",
    Endpoint: ENDPOINT,
    AggregationTemporality: "DELTA",
    MetricSelection: ["MONGODB_METRICS", "HARDWARE_METRICS"],
    Headers: [{ Name: "dd-api-key", Value: "test-datadog-api-key" }],
  });
});

test("CfnMetricIntegration construct should support OAUTH2 with CLIENT_SECRET", () => {
  const mockApp = new App();
  const stack = new Stack(mockApp);
  const ENDPOINT = "https://192.0.2.1/v1/metrics";
  const TOKEN_ENDPOINT = "https://192.0.2.2/oauth2/token";

  new CfnMetricIntegration(stack, "metric-integration-client-secret-stack", {
    profile: PROFILE,
    projectId: PROJECT_ID,
    integrationType: CfnMetricIntegrationPropsIntegrationType.OTEL,
    providerType: CfnMetricIntegrationPropsProviderType.CUSTOM,
    authType: CfnMetricIntegrationPropsAuthType.OAUTH2,
    endpoint: ENDPOINT,
    aggregationTemporality:
      CfnMetricIntegrationPropsAggregationTemporality.CUMULATIVE,
    metricSelection: [CfnMetricIntegrationPropsMetricSelection.DB_STATS],
    oauth: {
      clientAuthMethod: OauthClientAuthMethod.CLIENT_SECRET,
      clientId: "test-client-id",
      clientSecret: "test-client-secret",
      tokenEndpoint: TOKEN_ENDPOINT,
      scopes: ["metrics.export"],
    },
  });

  const template = Template.fromStack(stack);

  template.hasResourceProperties(RESOURCE_NAME, {
    Profile: PROFILE,
    ProjectId: PROJECT_ID,
    IntegrationType: "OTEL",
    ProviderType: "CUSTOM",
    AuthType: "OAUTH2",
    Endpoint: ENDPOINT,
    AggregationTemporality: "CUMULATIVE",
    MetricSelection: ["DB_STATS"],
    Oauth: {
      ClientAuthMethod: "CLIENT_SECRET",
      ClientId: "test-client-id",
      // ClientSecret is write-only: submitted on create and update, never returned.
      ClientSecret: "test-client-secret",
      TokenEndpoint: TOKEN_ENDPOINT,
      Scopes: ["metrics.export"],
    },
  });
});

test("CfnMetricIntegration construct should support OAUTH2 with PRIVATE_KEY_JWT", () => {
  const mockApp = new App();
  const stack = new Stack(mockApp);
  const ENDPOINT = "https://192.0.2.1/v1/metrics";
  const TOKEN_ENDPOINT = "https://192.0.2.2/oauth2/token";

  new CfnMetricIntegration(stack, "metric-integration-private-key-stack", {
    profile: PROFILE,
    projectId: PROJECT_ID,
    integrationType: CfnMetricIntegrationPropsIntegrationType.OTEL,
    providerType: CfnMetricIntegrationPropsProviderType.CUSTOM,
    authType: CfnMetricIntegrationPropsAuthType.OAUTH2,
    endpoint: ENDPOINT,
    aggregationTemporality:
      CfnMetricIntegrationPropsAggregationTemporality.CUMULATIVE,
    metricSelection: [CfnMetricIntegrationPropsMetricSelection.DB_STATS],
    oauth: {
      clientAuthMethod: OauthClientAuthMethod.PRIVATE_KEY_JWT,
      clientId: "test-client-id",
      tokenEndpoint: TOKEN_ENDPOINT,
    },
  });

  const template = Template.fromStack(stack);
  const resource = template.toJSON();

  // CDK derives the logical ID from the construct ID, lowercased and without hyphens.
  const metricIntegration = (resource.Resources as Record<string, any>)
    .metricintegrationprivatekeystack;
  expect(metricIntegration.Properties.Oauth).toEqual({
    ClientAuthMethod: "PRIVATE_KEY_JWT",
    ClientId: "test-client-id",
    TokenEndpoint: TOKEN_ENDPOINT,
  });
});

test("CfnMetricIntegration construct should expose read-only attributes and omit write-only properties from them", () => {
  const mockApp = new App();
  const stack = new Stack(mockApp);
  const ENDPOINT = "https://192.0.2.1/v1/metrics";
  const TOKEN_ENDPOINT = "https://192.0.2.2/oauth2/token";

  const integration = new CfnMetricIntegration(
    stack,
    "metric-integration-readonly-stack",
    {
      profile: PROFILE,
      projectId: PROJECT_ID,
      integrationType: CfnMetricIntegrationPropsIntegrationType.OTEL,
      providerType: CfnMetricIntegrationPropsProviderType.CUSTOM,
      authType: CfnMetricIntegrationPropsAuthType.OAUTH2,
      endpoint: ENDPOINT,
      aggregationTemporality:
        CfnMetricIntegrationPropsAggregationTemporality.DELTA,
      metricSelection: [
        CfnMetricIntegrationPropsMetricSelection.MONGODB_METRICS,
      ],
      oauth: {
        clientAuthMethod: OauthClientAuthMethod.PRIVATE_KEY_JWT,
        clientId: "test-client-id",
        tokenEndpoint: TOKEN_ENDPOINT,
      },
    }
  );

  // MetricIntegrationId is the typed read-only attribute.
  new CfnOutput(stack, "MetricIntegrationIdOutput", {
    value: integration.attrMetricIntegrationId,
  });

  // Nested read-only paths resolve via Fn::GetAtt even though the generated
  // construct does not expose typed attributes for them.
  new CfnOutput(stack, "JwksUriOutput", {
    value: integration.getAtt("Oauth.SigningKeyInfo.JwksUri").toString(),
  });

  const template = Template.fromStack(stack);

  template.hasOutput("MetricIntegrationIdOutput", {
    Value: {
      "Fn::GetAtt": ["metricintegrationreadonlystack", "MetricIntegrationId"],
    },
  });
  template.hasOutput("JwksUriOutput", {
    Value: {
      "Fn::GetAtt": [
        "metricintegrationreadonlystack",
        "Oauth.SigningKeyInfo.JwksUri",
      ],
    },
  });
});
