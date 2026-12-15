
export type PickList = {
  label?: string;
  value: string;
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

export type JobType = {
  id?: string;
  name: PickList;
  deadline?: PickList;
  employmentType?: PickList;
  experience?: PickList;
  position?: PickList;
  category?: PickList;
  description?: PickList
};