import {
  getAuth,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  updateDoc,
  Timestamp,
  addDoc,
  type DocumentSnapshot,
} from 'firebase/firestore';
import {
  getStorage,
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { app } from '../config/firebase';
import type { Video, User, VideoStatus, ShowSettings } from '../types';

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { auth, db, storage };

export const signIn = async (email: string, password: string) => {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return result.user;
};

export const signOut = async () => {
  await firebaseSignOut(auth);
};

export const onAuthChange = (callback: (user: FirebaseUser | null) => void) => {
  return onAuthStateChanged(auth, callback);
};

export const getUserRole = async (uid: string): Promise<User | null> => {
  const userDoc = await getDoc(doc(db, 'users', uid));
  if (userDoc.exists()) {
    const data = userDoc.data();
    return {
      uid: userDoc.id,
      email: data.email,
      role: data.role,
      createdAt: data.createdAt?.toDate() || new Date(),
    };
  }
  return null;
};

export const uploadVideo = async (
  file: File,
  onProgress: (progress: number) => void
): Promise<string> => {
  const fileName = `${Date.now()}_${file.name}`;
  const storageRef = ref(storage, `videos/${fileName}`);

  return new Promise((resolve, reject) => {
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress(progress);
      },
      (error) => {
        reject(error);
      },
      async () => {
        const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
        resolve(downloadUrl);
      }
    );
  });
};

export const createVideo = async (videoData: Omit<Video, 'id' | 'createdAt' | 'status' | 'approvedAt' | 'rejectedAt' | 'rejectionReason' | 'laughedAt' | 'paidAt' | 'rewardAmount'>) => {
  const docData = {
    ...videoData,
    status: 'pending' as VideoStatus,
    rewardAmount: 0,
    createdAt: Timestamp.now(),
    approvedAt: null,
    rejectedAt: null,
    rejectionReason: null,
    laughedAt: null,
    paidAt: null,
  };

  const docRef = await addDoc(collection(db, 'videos'), docData);
  return docRef.id;
};

export const getVideos = async (
  status?: VideoStatus,
  lastDoc?: DocumentSnapshot,
  pageSize: number = 20
): Promise<{ videos: Video[]; lastDoc: DocumentSnapshot | null }> => {
  let q;
  const videosRef = collection(db, 'videos');

  if (status) {
    q = query(
      videosRef,
      where('status', '==', status),
      orderBy('createdAt', 'desc'),
      limit(pageSize)
    );
  } else {
    q = query(
      videosRef,
      orderBy('createdAt', 'desc'),
      limit(pageSize)
    );
  }

  if (lastDoc) {
    if (status) {
      q = query(
        videosRef,
        where('status', '==', status),
        orderBy('createdAt', 'desc'),
        startAfter(lastDoc),
        limit(pageSize)
      );
    } else {
      q = query(
        videosRef,
        orderBy('createdAt', 'desc'),
        startAfter(lastDoc),
        limit(pageSize)
      );
    }
  }

  const snapshot = await getDocs(q);
  const videos = snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      title: data.title,
      description: data.description,
      telegram: data.telegram,
      videoUrl: data.videoUrl,
      paymentType: data.paymentType,
      paymentData: data.paymentData,
      status: data.status,
      rewardAmount: data.rewardAmount,
      createdAt: data.createdAt?.toDate() || new Date(),
      approvedAt: data.approvedAt?.toDate() || null,
      rejectedAt: data.rejectedAt?.toDate() || null,
      rejectionReason: data.rejectionReason,
      laughedAt: data.laughedAt?.toDate() || null,
      paidAt: data.paidAt?.toDate() || null,
    } as Video;
  });

  const newLastDoc = snapshot.docs[snapshot.docs.length - 1] || null;

  return { videos, lastDoc: newLastDoc };
};

export const getVideo = async (id: string): Promise<Video | null> => {
  const docRef = doc(db, 'videos', id);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  const data = docSnap.data();
  return {
    id: docSnap.id,
    title: data.title,
    description: data.description,
    telegram: data.telegram,
    videoUrl: data.videoUrl,
    paymentType: data.paymentType,
    paymentData: data.paymentData,
    status: data.status,
    rewardAmount: data.rewardAmount,
    createdAt: data.createdAt?.toDate() || new Date(),
    approvedAt: data.approvedAt?.toDate() || null,
    rejectedAt: data.rejectedAt?.toDate() || null,
    rejectionReason: data.rejectionReason,
    laughedAt: data.laughedAt?.toDate() || null,
    paidAt: data.paidAt?.toDate() || null,
  };
};

export const updateVideoStatus = async (
  id: string,
  status: VideoStatus,
  additionalData?: { rejectionReason?: string; rewardAmount?: number }
): Promise<void> => {
  const docRef = doc(db, 'videos', id);
  const updateData: Record<string, unknown> = { status };

  switch (status) {
    case 'approved':
      updateData.approvedAt = Timestamp.now();
      break;
    case 'rejected':
      updateData.rejectedAt = Timestamp.now();
      if (additionalData?.rejectionReason) {
        updateData.rejectionReason = additionalData.rejectionReason;
      }
      break;
    case 'laughed':
      updateData.laughedAt = Timestamp.now();
      if (additionalData?.rewardAmount) {
        updateData.rewardAmount = additionalData.rewardAmount;
      }
      break;
    case 'paid':
      updateData.paidAt = Timestamp.now();
      break;
    case 'archived':
      break;
    default:
      break;
  }

  await updateDoc(docRef, updateData);
};

export const getShowSettings = async (): Promise<ShowSettings | null> => {
  const docRef = doc(db, 'settings', 'show');
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  const data = docSnap.data();
  return {
    rewardAmount: data.rewardAmount || 10,
    updatedAt: data.updatedAt?.toDate() || new Date(),
  };
};

export const updateShowSettings = async (settings: Partial<ShowSettings>): Promise<void> => {
  const docRef = doc(db, 'settings', 'show');
  await setDoc(docRef, {
    ...settings,
    updatedAt: Timestamp.now(),
  }, { merge: true });
};

export const deleteVideo = async (videoUrl: string, videoId: string): Promise<void> => {
  const storageRef = ref(storage, videoUrl);
  await deleteObject(storageRef);
  const docRef = doc(db, 'videos', videoId);
  await updateDoc(docRef, { status: 'deleted' });
};

export const searchVideos = async (
  searchTerm: string,
  status?: VideoStatus
): Promise<Video[]> => {
  const videosRef = collection(db, 'videos');
  let q;

  if (status) {
    q = query(
      videosRef,
      where('status', '==', status),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
  } else {
    q = query(
      videosRef,
      orderBy('createdAt', 'desc'),
      limit(100)
    );
  }

  const snapshot = await getDocs(q);
  const videos = snapshot.docs
    .map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        title: data.title,
        description: data.description,
        telegram: data.telegram,
        videoUrl: data.videoUrl,
        paymentType: data.paymentType,
        paymentData: data.paymentData,
        status: data.status,
        rewardAmount: data.rewardAmount,
        createdAt: data.createdAt?.toDate() || new Date(),
        approvedAt: data.approvedAt?.toDate() || null,
        rejectedAt: data.rejectedAt?.toDate() || null,
        rejectionReason: data.rejectionReason,
        laughedAt: data.laughedAt?.toDate() || null,
        paidAt: data.paidAt?.toDate() || null,
      } as Video;
    })
    .filter(
      (video) =>
        video.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        video.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        video.telegram.toLowerCase().includes(searchTerm.toLowerCase())
    );

  return videos;
};
