import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Link } from 'react-router-dom';
import { Calendar, User, ArrowRight, Loader, Globe } from 'lucide-react';

export default function BlogList() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPosts();
  }, []);

  async function fetchPosts() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('status', 'published') // or something similar like is_published
        .order('published_at', { ascending: false });

      if (error) throw error;
      setPosts(data || []);
    } catch (err) {
      console.error('Error fetching posts:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex justify-center items-center">
        <Loader className="w-12 h-12 text-cyan-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 pt-32 pb-20">
      <div className="max-w-6xl mx-auto px-6">
        <header className="mb-16 text-center space-y-4">
          <h1 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-linear-to-r from-cyan-400 via-blue-500 to-purple-600 tracking-tight">
            Latest Insights
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto font-medium">
            Dive into our world of thoughts, tutorials, and engineering deep dives.
          </p>
        </header>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-6 rounded-3xl mb-12 text-center text-lg font-bold">
            Failed to load library: {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.length > 0 ? (
            posts.map((post) => (
              <Link
                to={`/post/${post.slug}`}
                key={post.id}
                className="group flex flex-col bg-white/5 border border-white/10 rounded-[2.5rem] overflow-hidden hover:border-cyan-500/50 transition-all duration-500 hover:shadow-2xl hover:shadow-cyan-500/10 hover:-translate-y-2"
              >
                <div className="relative aspect-video overflow-hidden">
                  <div className="absolute inset-0 bg-slate-900/40 animate-pulse" />
                  <img
                    src={post.image_url || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=2370'}
                    alt={post.title}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="px-4 py-1.5 bg-black/60 backdrop-blur-md rounded-full text-xs font-black text-cyan-400 uppercase tracking-widest border border-white/10">
                      {post.category || 'Article'}
                    </span>
                  </div>
                </div>

                <div className="p-8 flex flex-col flex-1">
                  <div className="flex items-center gap-4 text-xs font-bold text-slate-400 mb-4 tracking-widest uppercase">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(post.published_at || post.created_at).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" />
                      {post.author || 'Admin'}
                    </span>
                  </div>
                  <h3 className="text-2xl font-black text-white mb-3 tracking-tight group-hover:text-cyan-400 transition-colors line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="text-slate-400 leading-relaxed line-clamp-3 mb-6 flex-1">
                    {post.excerpt || post.content.substring(0, 150) + '...'}
                  </p>

                  <div className="pt-6 border-t border-white/5 flex items-center justify-between text-sm font-black text-white group-hover:text-cyan-400 transition-colors uppercase tracking-widest">
                    <span>Read Article</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform duration-300" />
                  </div>
                </div>
              </Link>
            ))
          ) : !loading && !error && (
            <div className="col-span-full py-32 rounded-[3.5rem] border-2 border-dashed border-white/10 flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mb-6">
                <Globe className="w-10 h-10 text-slate-600" />
              </div>
              <h3 className="text-2xl font-black text-white tracking-tight mb-2">No Posts Yet</h3>
              <p className="text-slate-400 font-medium">Check back soon for new content!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
