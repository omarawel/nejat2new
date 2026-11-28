
import { db, isFirebaseConfigured } from './firebase';
import { collection, addDoc, onSnapshot, query, doc, getDoc, getDocs, deleteDoc, updateDoc, Timestamp, orderBy, where, limit } from 'firebase/firestore';

export interface BlogPost {
  id?: string;
  slug: string;
  title: string;
  content: string;
  author: string;
  imageUrl?: string;
  createdAt: Timestamp;
  isPublished: boolean;
}

// Add a new blog post
export const addBlogPost = async (post: Omit<BlogPost, 'id' | 'createdAt'>) => {
  if (!post.slug || !post.title || !post.content) {
    throw new Error('Slug, title, and content are required.');
  }
  const postsCol = collection(db, 'blogPosts');
  return addDoc(postsCol, {
    ...post,
    createdAt: Timestamp.now(),
  });
};

// Get real-time updates for all blog posts (for admin)
export const getBlogPosts = (callback: (posts: BlogPost[]) => void) => {
  const postsCol = collection(db, 'blogPosts');
  const q = query(postsCol, orderBy('createdAt', 'desc'));

  const unsubscribe = onSnapshot(q, (querySnapshot) => {
    const posts: BlogPost[] = [];
    querySnapshot.forEach((doc) => {
      posts.push({ id: doc.id, ...doc.data() } as BlogPost);
    });
    callback(posts);
  }, (error) => {
    console.error("Error fetching blog posts:", error);
    callback([]);
  });

  return unsubscribe;
};

// Get all published posts once (for public blog page)
export const getPublishedPostsOnce = async (): Promise<BlogPost[]> => {
    if (!isFirebaseConfigured) {
        return [];
    }
    const postsCol = collection(db, 'blogPosts');
    const q = query(postsCol, where('isPublished', '==', true), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    const posts: BlogPost[] = [];
    querySnapshot.forEach((doc) => {
        posts.push({ id: doc.id, ...doc.data() } as BlogPost);
    });
    return posts;
}

// Get a single blog post by its slug
export const getBlogPostBySlug = async (slug: string): Promise<BlogPost | null> => {
    if (!isFirebaseConfigured) {
        return null;
    }
    const postsCol = collection(db, 'blogPosts');
    const q = query(postsCol, where('slug', '==', slug), where('isPublished', '==', true), limit(1));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        return null;
    }

    const doc = querySnapshot.docs[0];
    return { id: doc.id, ...doc.data() } as BlogPost;
}

// Update a blog post
export const updateBlogPost = (postId: string, data: Partial<Omit<BlogPost, 'id'>>) => {
  if (!postId) {
    throw new Error("Post ID is required for update.");
  }
  const postDoc = doc(db, 'blogPosts', postId);
  return updateDoc(postDoc, data);
};

// Delete a blog post
export const deleteBlogPost = (postId: string) => {
  if (!postId) {
    throw new Error('Post ID cannot be empty');
  }
  const postDoc = doc(db, 'blogPosts', postId);
  return deleteDoc(postDoc);
};
