# metric-integration

The official [MongoDB Atlas](https://www.mongodb.com/) AWS CDK resource for Node.js.

> AWS CDK [L1 construct] and data structures for the [AWS CloudFormation Registry] type `MongoDB::Atlas::MetricIntegration` v1.0.0.

[L1 construct]: https://docs.aws.amazon.com/cdk/latest/guide/constructs.html
[AWS CloudFormation Registry]: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/registry.html

## Description

Configures a push-based OpenTelemetry (OTLP) metrics export integration for MongoDB Atlas. Atlas exports the metric categories you select in `MetricSelection` to your OTLP `Endpoint`, authenticated either with static HTTP headers (`AuthType: HEADER`) or with OAuth 2.0 client credentials (`AuthType: OAUTH2`). `ProviderType` selects the receiving service: `CUSTOM`, `DATADOG`, `DYNATRACE`, or `NEW_RELIC`. After creation, the read-only `MetricIntegrationId` attribute is available via `Fn::GetAtt`.

Things to keep in mind when you use this construct:

- `Headers` and `Oauth.ClientSecret` are write-only. CloudFormation submits them on create and update, but never returns them. If you need the header names, read the read-only `HeadersRedacted` property, whose values are redacted.
- `Fn::GetAtt` resolves only read-only paths: `MetricIntegrationId` and the `Oauth.SigningKeyInfo` leaves (`Algorithm`, `CreatedAt`, `JwksUri`, `Kid`). The generated construct exposes `attrMetricIntegrationId` as a typed attribute; for the nested paths use `getAtt`, as shown in the example below. `HeadersRedacted` is read-only but a list, so `Fn::GetAtt` cannot carry it into a template output; read it from the Atlas API instead.
- Atlas sends test metrics to the `Endpoint` when you create a `HEADER` integration, so the endpoint must be reachable and the header value must be a real credential. `OAUTH2` integrations accept unreachable endpoints, so you can create them with RFC 5737 addresses such as `https://192.0.2.1/v1/metrics`.
- When you update a `HEADER` integration, keep `Headers` set. Atlas rejects an update that drops them. When you update an `OAUTH2` integration, omitting `Oauth.ClientSecret` keeps the stored secret.
- When `ProviderType` is `DATADOG`, `AggregationTemporality` must be `DELTA`.
- `IntegrationType` cannot change after creation. CloudFormation rejects the change at property validation.

## MongoDB Atlas API Docs

For more information about the API refer to: [API Endpoints](https://www.mongodb.com/docs/api/doc/atlas-admin-api-v2/group/endpoint-metric-integrations)

## Usage

In order to use this library, you will need to activate this AWS CloudFormation Registry type in your account. You can do this via the AWS Management Console or using the [AWS CLI](https://aws.amazon.com/cli/) using the following command:

```sh
aws cloudformation activate-type \
  --type-name MongoDB::Atlas::MetricIntegration \
  --publisher-id bb989456c78c398a858fef18f2ca1bfc1fbba082 \
  --type RESOURCE \
  --execution-role-arn ROLE-ARN
```

Alternatively:

```sh
aws cloudformation activate-type \
  --public-type-arn arn:aws:cloudformation:us-east-1::type/resource/bb989456c78c398a858fef18f2ca1bfc1fbba082/MongoDB-Atlas-MetricIntegration \
  --execution-role-arn ROLE-ARN
```

You can find more information about activating this type in the [AWS CloudFormation documentation](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/registry-public.html).

## Example

HEADER authentication, exporting to Datadog:

```ts
import {
  CfnMetricIntegration,
  CfnMetricIntegrationPropsAggregationTemporality,
  CfnMetricIntegrationPropsAuthType,
  CfnMetricIntegrationPropsIntegrationType,
  CfnMetricIntegrationPropsMetricSelection,
  CfnMetricIntegrationPropsProviderType,
} from 'awscdk-resources-mongodbatlas';

const metricIntegration = new CfnMetricIntegration(this, 'MetricIntegration', {
    profile: atlasProps.profile,
    projectId: atlasProps.projectId,
    integrationType: CfnMetricIntegrationPropsIntegrationType.OTEL,
    providerType: CfnMetricIntegrationPropsProviderType.DATADOG,
    authType: CfnMetricIntegrationPropsAuthType.HEADER,
    endpoint: 'https://otlp.datadoghq.com/v1/metrics',
    aggregationTemporality: CfnMetricIntegrationPropsAggregationTemporality.DELTA,
    metricSelection: [
        CfnMetricIntegrationPropsMetricSelection.MONGODB_METRICS,
        CfnMetricIntegrationPropsMetricSelection.HARDWARE_METRICS,
    ],
    headers: [{ name: 'dd-api-key', value: atlasProps.datadogApiKey }],
});
```

OAUTH2 authentication with an Atlas-managed private key, reading the read-only attributes:

```ts
import {
  CfnMetricIntegration,
  CfnMetricIntegrationPropsAggregationTemporality,
  CfnMetricIntegrationPropsAuthType,
  CfnMetricIntegrationPropsIntegrationType,
  CfnMetricIntegrationPropsMetricSelection,
  CfnMetricIntegrationPropsProviderType,
  OauthClientAuthMethod,
} from 'awscdk-resources-mongodbatlas';
import { CfnOutput } from 'aws-cdk-lib';

const metricIntegration = new CfnMetricIntegration(this, 'MetricIntegration', {
    profile: atlasProps.profile,
    projectId: atlasProps.projectId,
    integrationType: CfnMetricIntegrationPropsIntegrationType.OTEL,
    providerType: CfnMetricIntegrationPropsProviderType.CUSTOM,
    authType: CfnMetricIntegrationPropsAuthType.OAUTH2,
    endpoint: 'https://192.0.2.1/v1/metrics',
    aggregationTemporality: CfnMetricIntegrationPropsAggregationTemporality.CUMULATIVE,
    metricSelection: [CfnMetricIntegrationPropsMetricSelection.MONGODB_METRICS],
    oauth: {
        clientAuthMethod: OauthClientAuthMethod.PRIVATE_KEY_JWT,
        clientId: atlasProps.oauthClientId,
        tokenEndpoint: 'https://192.0.2.2/oauth2/token',
    },
});

new CfnOutput(this, 'MetricIntegrationId', {
    value: metricIntegration.attrMetricIntegrationId,
});

// The nested read-only paths have no typed attribute, so use getAtt.
new CfnOutput(this, 'JwksUri', {
    value: metricIntegration.getAtt('Oauth.SigningKeyInfo.JwksUri').toString(),
});
```

## Feedback

This library is auto-generated and published to all supported programming languages by the [cdklabs/cdk-cloudformation] project based on the API schema published for `MongoDB::Atlas::MetricIntegration`.

- Issues related to this generated library should be [reported here](https://github.com/cdklabs/cdk-cloudformation/issues/new?title=Issue+with+%40cdk-cloudformation%2Fmongodb-atlas-metricintegration+v1.0.0).
- Issues related to `MongoDB::Atlas::MetricIntegration` should be reported to the [publisher](https://github.com/mongodb/mongodbatlas-cloudformation-resources/issues).
- Feature requests should be [reported here](https://feedback.mongodb.com/ideas?category=7548141186718564699)

[cdklabs/cdk-cloudformation]: https://github.com/cdklabs/cdk-cloudformation

## License

Distributed under the Apache-2.0 License.
