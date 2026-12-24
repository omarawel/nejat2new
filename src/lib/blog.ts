
import { db, isFirebaseConfigured } from './firebase';
import { collection, addDoc, onSnapshot, query, doc, getDoc, getDocs, deleteDoc, updateDoc, Timestamp, orderBy, where, limit } from 'firebase/firestore';

export type EditorialContentType = 'blog' | 'news' | 'faq' | 'khutbah';
export type EditorialLanguage = 'de' | 'en';
export type EditorialStatus = 'draft' | 'published';

export interface BlogPost {
  id?: string;
  type?: EditorialContentType;
  slug: string;
  title: string;
  excerpt?: string;
  content: string;
  body?: string;
  bodyFormat?: 'markdown' | 'html';
  author: string;
  speaker?: string | null;
  imageUrl?: string;
  coverImageUrl?: string | null;
  category?: string | null;
  tags?: string[];
  language?: EditorialLanguage;
  translationGroupId?: string | null;
  status?: EditorialStatus;
  seoTitle?: string | null;
  metaDescription?: string | null;
  sources?: string[];
  createdAt: Timestamp;
  updatedAt?: Timestamp;
  publishedAt?: Timestamp | null;
  isPublished: boolean;
  createdByApiKeyId?: string | null;
  createdBySource?: 'admin' | 'api';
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
    try {
        const postsCol = collection(db, 'blogPosts');
        const q = query(postsCol, where('isPublished', '==', true));
        const querySnapshot = await getDocs(q);
        const posts: BlogPost[] = [];
        querySnapshot.forEach((d) => {
            posts.push({ id: d.id, ...d.data() } as BlogPost);
        });
        posts.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
        return posts;
    } catch (error) {
        console.error("Error fetching published posts:", error);
        return [];
    }
}

// Get a single blog post by its slug
export const getBlogPostBySlug = async (slug: string): Promise<BlogPost | null> => {
    if (!isFirebaseConfigured) {
        return null;
    }
    try {
        const postsCol = collection(db, 'blogPosts');
        const q = query(postsCol, where('isPublished', '==', true));
        const querySnapshot = await getDocs(q);

        const match = querySnapshot.docs.find((d) => d.data()?.slug === slug);
        if (!match) {
            return null;
        }
        return { id: match.id, ...match.data() } as BlogPost;
    } catch (error) {
        console.error("Error fetching blog post by slug:", error);
        return null;
    }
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
