export const GET_JOB_DETAIL_QUERY = `
    query GetJobDetail($id: ID!) {
        uiapi {
            query {
                Job__c(where: { Id: { eq: $id } }) {
                    edges {
                        node {
                            id: Id
                            name: Name { value }
                            content: content__c { value }
                            employmentType: employmentType__c { value label: displayValue }
                            experience: experience__c { value label: displayValue }
                            position: position__r {
                                value: Id
                                label: Name { value }
                            }
                            deadline: deadline__c { value }
                            category: category__c { value label: displayValue }
                            content2: content2__c { value }
                            content3: content3__c { value }
                        }
                    }
                }
            }
        }
    }
`;