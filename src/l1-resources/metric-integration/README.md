# metric-integration

The official [MongoDB Atlas](https://www.mongodb.com/) AWS CDK resource for Node.js.

> AWS CDK [L1 construct] and data structures for the [AWS CloudFormation Registry] type `MongoDB::Atlas::MetricIntegration` v1.0.0.

[L1 construct]: https://docs.aws.amazon.com/cdk/latest/guide/constructs.html
[AWS CloudFormation Registry]: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/registry.html

## Description

Configures a push-based OpenTelemetry (OTLP) metrics export integration for MongoDB Atlas. Atlas exports the metric categories you select in `MetricSelection` to your OTLP `Endpoint`, authenticated either with static HTTP headers (`AuthType: HEADER`) or with OAuth 2.0 client credentials (`AuthType: OAUTH2`). `ProviderType` selects the receiving service: `CUSTOM`, `DATADOG`, `DYNATRACE`, or `NEW_RELIC`. For `OAUTH2` with `PRIVATE_KEY_JWT`, Atlas generates and manages the signing key; read its JWKS URL with `getAtt('Oauth.SigningKeyInfo.JwksUri')` and register it with your identity provider.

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

## Example: [metric-integration.ts](../../../examples/l1-resources/metric-integration.ts)

```ts
import {
  CfnMetricIntegration,
  CfnMetricIntegrationPropsAggregationTemporality,
  CfnMetricIntegrationPropsIntegrationType,
  CfnMetricIntegrationPropsMetricSelection,
  CfnMetricIntegrationPropsProviderType,
} from 'awscdk-resources-mongodbatlas';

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
```

## Feedback

This library is auto-generated and published to all supported programming languages by the [cdklabs/cdk-cloudformation] project based on the API schema published for `MongoDB::Atlas::MetricIntegration`.

* Issues related to this generated library should be [reported here](https://github.com/cdklabs/cdk-cloudformation/issues/new?title=Issue+with+%40cdk-cloudformation%2Fmongodb-atlas-metricintegration+v1.0.0).
* Issues related to `MongoDB::Atlas::MetricIntegration` should be reported to the [publisher](https://github.com/mongodb/mongodbatlas-cloudformation-resources/issues).
* Feature requests should be [reported here](https://feedback.mongodb.com/ideas?category=7548141186718564699)

[cdklabs/cdk-cloudformation]: https://github.com/cdklabs/cdk-cloudformation

## License

Distributed under the Apache-2.0 License.
