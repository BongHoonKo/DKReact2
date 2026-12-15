export const formatPickList = (json: any, fieldName: string) => {
    const fields = json?.data?.uiapi?.objectInfos[0]?.fields;
    if(fields?.length > 0) {
        const picklistField = fields.find((field: any) => field.ApiName === fieldName);
        if(picklistField) {
            const picklistValues = picklistField.picklistValuesByRecordTypeIDs[0].picklistValues;
            return picklistValues.map((value: any) => ({
                label: value.label,
                value: value.value,
            }));
        }
    }
};