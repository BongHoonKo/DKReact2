export const CREATE_JOB_APPLICATION_MUTATION = `
  mutation CreateJobApplication($input: Job_Application__cCreateInput!) {
    uiapi {
      Job_Application__cCreate(input: $input) {
        Record {
          Id
        }
      }
    }
  }
`;

export const GET_JOB_POSITIONS_QUERY = `
    query getJobPositions {
        uiapi {
            query {
                Job_Positions__c(first: 50) {
                    edges {
                        node {
                            value: Id
                            label: Name { value }
                        }
                    }
                }
            }
        }
    }
`;