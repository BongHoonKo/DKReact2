
export type PickList = {
  label: string | null;
  value: string | null;
};
export type Response = {
  success: boolean;
  message: string;
}

export type Jobs = {
  id?: string;
  name?: string;
  content?: string;
  content2?: string;
  content3?: string;
  deadline?: Date;
  employmentType?: string;
  experience?: string;
  position?: PickList;
  description?: string;
  category?: string;
};

export type FieldValue<T = string> = { value: T | null };
export type JobType = {
  id?: string;
  name: FieldValue;
  deadline?: FieldValue;
  employmentType?: PickList;
  experience?: PickList;
  position?: JobPosition | null;
  category?: PickList;
  description?: FieldValue;
  content?: FieldValue;
  content2?: FieldValue;
  content3?: FieldValue;
};

export type JobPosition = {
  value: string;
  label: FieldValue;
}

export type UiapiQuery<TObject extends string, TNode> = {
  uiapi: {
    query: {
      [K in TObject]: {
        edges: { node: TNode }[], 
        totalCount?: number, 
        pageInfo?: { hasNextPage: boolean, endCursor: string } 
      };
    }
  }
}

export type UiapiTotalCountQuery<TObject extends string, TResult> = {
  uiapi: {
    query: {
      [K in TObject]: TResult;
    }
  }
};

export type UiapiPickListQuery = {
	uiapi: {
		objectInfos: {
        fields: {
				  ApiName: string;
          picklistValuesByRecordTypeIDs: {
            picklistValues: PickList[]
          }[];
			}[];
		}[];
	}
}