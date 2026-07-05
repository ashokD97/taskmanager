export interface IComplaint {
  _id: string;
  userId: string;
  libraryId: string;
  libraryName: string;
  subscriptionId: string;
  type: string;
  description: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  createdAt: Date;
  updatedAt: Date;
}
