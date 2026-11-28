import { db, handleFirestoreError, OperationType } from './firebase';
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  doc,
  deleteDoc,
  updateDoc,
  Timestamp,
  orderBy,
} from 'firebase/firestore';

export interface ContactSubmission {
  id?: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: Timestamp;
  isRead: boolean;
}

// Add a new contact submission
export const addContactSubmission = async (
  submission: Omit<ContactSubmission, 'id' | 'createdAt' | 'isRead'>
) => {
  if (
    !submission.name ||
    !submission.email ||
    !submission.subject ||
    !submission.message
  ) {
    throw new Error('All fields are required for contact submission');
  }
  const path = 'contactSubmissions';
  const submissionsCol = collection(db, path);
  try {
    return await addDoc(submissionsCol, {
      ...submission,
      isRead: false,
      createdAt: Timestamp.now(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

// Get real-time updates for all submissions
export const getSubmissions = (
  callback: (submissions: ContactSubmission[]) => void
) => {
  const path = 'contactSubmissions';
  const submissionsCol = collection(db, path);
  const q = query(submissionsCol, orderBy('createdAt', 'desc'));

  const unsubscribe = onSnapshot(
    q,
    (querySnapshot) => {
      const submissions: ContactSubmission[] = [];
      querySnapshot.forEach((d) => {
        submissions.push({ id: d.id, ...d.data() } as ContactSubmission);
      });
      callback(submissions);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );

  return unsubscribe;
};

// Update a submission (e.g., mark as read)
export const updateSubmission = async (
  submissionId: string,
  data: Partial<Omit<ContactSubmission, 'id' | 'createdAt'>>
) => {
  if (!submissionId) {
    throw new Error('Submission ID is required for update.');
  }
  const path = `contactSubmissions/${submissionId}`;
  const submissionDoc = doc(db, 'contactSubmissions', submissionId);
  try {
    return await updateDoc(submissionDoc, data);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

// Delete a submission
export const deleteSubmission = async (submissionId: string) => {
  if (!submissionId) {
    throw new Error('Submission ID cannot be empty');
  }
  const path = `contactSubmissions/${submissionId}`;
  const submissionDoc = doc(db, 'contactSubmissions', submissionId);
  try {
    return await deleteDoc(submissionDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};
