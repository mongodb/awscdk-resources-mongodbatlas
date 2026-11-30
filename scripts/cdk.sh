#!/bin/bash

# Copyright 2024 MongoDB Inc
#
# Licensed under the Apache License, Version 2.0 (the "License");
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at
#
#      http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing, software
# distributed under the License is distributed on an "AS IS" BASIS,
# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
# See the License for the specific language governing permissions and
# limitations under the License.

# This shell script can be use to generate one L1 CDK Construct.
# The script uses the CFN template to generate the CDK resource.
#
# How to use it: ./scripts/cdk.sh "<RESOURCE NAME>"

set -euo pipefail

_print_usage() {
	echo
	echo 'Usage:'
	echo './scripts/cdk.sh "<RESOURCE NAME>"'
	echo
	echo 'Example:'
	echo './scripts/cdk.sh database-user'
	echo
}

if [ "$#" -ne 1 ]; then
	echo "Error: please provide the resource name"
	_print_usage
	exit 1
fi

resource=$1
resourceNoDashes=${resource//-/}
mainFileRoot="mongodb-atlas-${resourceNoDashes}"
temp_dir=$(mktemp -d)
trap 'rm -rf "$temp_dir"' EXIT # temp dir cleanup when script exits
resourceHttp="https://raw.githubusercontent.com/mongodb/mongodbatlas-cloudformation-resources/master/cfn-resources/${resource}/${mainFileRoot}.json"
resourceTemp="${temp_dir}/${mainFileRoot}.json"

echo "Generating L1 CDK resource: ${resource}, resourceNoDashes: ${resourceNoDashes}, resourceHttp: ${resourceHttp}"
curl  -sSfL -o "${resourceTemp}" "${resourceHttp}"
resourceType=$(jq -r '.typeName' "${resourceTemp}")
npx cdk-import cfn -l typescript -s "${resourceTemp}" -o "src/l1-resources/${resource}" "${resourceType}"

# Rename resource file to index.ts file
dest="src/l1-resources/${resource}/index.ts"
mv "src/l1-resources/${resource}/${mainFileRoot}.ts" "${dest}"

# Remove UNDERSCORE_, HYPHEN_, PERIOD_ and VALUE_ strings from the generated file
sed -e 's/UNDERSCORE_//g' -e 's/HYPHEN_//g' -e 's/PERIOD_//g' -e 's/VALUE_//g' "${dest}" > "${dest}.tmp" && mv "${dest}.tmp" "${dest}"

# Fix @typescript-eslint/no-shadow es-linter error in file federated-database-instance/index.ts
sed -e 's/map(y => toJson_TagSet(y))/map(x => toJson_TagSet(x))/g' "${dest}" > "${dest}.tmp" && mv "${dest}.tmp" "${dest}"

# Fix errors like `Definition for rule '@stylistic/max-len' was not found      @stylistic/max-len` until eslint 9 is supported by projen: https://github.com/projen/projen/issues/3240
sed -e 's|@stylistic/max-len, ||g' -e 's|, @stylistic/quote-props||g' "${dest}" > "${dest}.tmp" && mv "${dest}.tmp" "${dest}"

# Keep generated output stable with repository formatting conventions.
npx prettier --write "${dest}"

echo
echo "L1 CDK resource generated succesfully: ${resource}, CFN type: ${resourceType}"
