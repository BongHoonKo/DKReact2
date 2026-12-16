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