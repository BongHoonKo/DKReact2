export const CREATE_INQUIRY_MUTATION = `
    mutation createInquiry($input: Inquiry__cCreateInput!) {
        uiapi {
            Inquiry__cCreate(input: $input) {
                Record {
                    Id
                }
            }
        }
    }
`;