export const GET_JOB_LIST_QUERY = `
  query GetJobList($pageSize: Int!, $after: String, $where: Job__c_Filter) {
    uiapi {
      query {
        Job__c(first: $pageSize, after: $after, where: $where) {
          totalCount
          pageInfo {
            hasNextPage
            endCursor
          }
          edges {
            node {
              id: Id
              name: Name { value }
              category: category__c { value label: displayValue }
              deadline: deadline__c { value }
              employmentType: employmentType__c { value label: displayValue }
              experience: experience__c { value label: displayValue }
              position: position__r {
                value: Id
                label: Name { value }
              }
            }
          }
        }
      }
    }
  }
`;