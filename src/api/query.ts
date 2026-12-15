export const GetPickListQuery = `
    query GetPicklistOptions($objectName: String!, $fieldName: String!) {
        uiapi {
            objectInfos(objectInfoInputs: {
                apiName: $objectName
                fieldNames: [$fieldName]
            }) {
                fields {
                    ApiName
                    ... on PicklistField {
                        picklistValuesByRecordTypeIDs {
                            picklistValues {
                                label
                                value
                            }
                        }
                    }
                }
            }
        }
    }
`;