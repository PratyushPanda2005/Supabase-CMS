import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useParams, Link } from 'react-router-dom';
import { Calendar, User, ArrowLeft, Loader, Tag } from 'lucide-react';

export default function BlogPost() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPost();
  }, [slug]);

  async function fetchPost() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('slug', slug)
        .single();

      if (error) throw error;
      setPost(data);
    } catch (err) {
      console.error('Error fetching post:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center">
        <Loader className="w-12 h-12 text-cyan-500 animate-[spin_1.5s_linear_infinite]" />
        <span className="mt-4 text-xs font-black tracking-widest text-cyan-500 uppercase">Loading Article</span>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-6 text-center">
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-8 rounded-[3rem] max-w-lg shadow-[0_0_50px_rgba(239,68,68,0.15)] backdrop-blur-3xl">
          <h2 className="text-3xl font-black tracking-tight mb-4">Article Not Found</h2>
          <p className="text-red-400/80 mb-8 font-medium">{error || 'The requested article could not be located.'}</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-8 py-4 bg-red-500 hover:bg-red-600 text-white font-black rounded-2xl transition-all shadow-lg uppercase tracking-widest text-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Library
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Hero Header */}
      <div className="relative h-[60vh] min-h-[500px] flex items-end">
        <div className="absolute inset-0 z-0">
          <img
            src={post.image_url || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=2370'}
            alt={post.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-slate-950/80 to-slate-950/20" />
        </div>

        <div className="relative z-10 w-full max-w-4xl mx-auto px-6 pb-20">
          <div className="mb-8">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl transition-all border border-white/10 uppercase tracking-widest text-[10px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[10px] font-black tracking-[0.2em] text-cyan-400 uppercase mb-6">
            <span className="flex items-center gap-2 bg-cyan-500/10 px-4 py-2 rounded-full border border-cyan-500/20">
              <Calendar className="w-4 h-4" />
              {new Date(post.published_at || post.created_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </span>
            <span className="flex items-center gap-2 bg-blue-500/10 px-4 py-2 rounded-full border border-blue-500/20 text-blue-400">
              <Tag className="w-4 h-4" />
              {post.category || 'Engineering'}
            </span>
            <span className="flex items-center gap-2 bg-purple-500/10 px-4 py-2 rounded-full border border-purple-500/20 text-purple-400">
              <User className="w-4 h-4" />
              {post.author || 'Admin'}
            </span>
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-white leading-tight tracking-tight mb-8">
            {post.title}
          </h1>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-4xl mx-auto px-6 py-20">
        <article className="prose prose-invert prose-lg prose-cyan max-w-none">
          <div className="bg-white/5 border border-white/10 p-10 md:p-16 rounded-[3rem] shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/5 blur-[100px] rounded-full pointer-events-none" />
            
            {post.content.split('\n').map((paragraph, index) => (
              paragraph.trim() ? (
                <p key={index} className="text-slate-300 leading-relaxed font-medium mb-8 text-xl">
                  {paragraph}
                </p>
              ) : <br key={index} />
            ))}
          </div>
        </article>

        <div className="mt-20 pt-10 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-linear-to-tr from-cyan-500 to-blue-600 p-[2px]">
              <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center border-2 border-slate-900">
                <User className="w-8 h-8 text-white/50" />
              </div>
            </div>
            <div>
              <p className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.2em] mb-1">Written By</p>
              <p className="text-xl font-bold text-white tracking-tight">{post.author || 'NexusCMS Admin'}</p>
            </div>
          </div>
          <Link
            to="/"
            className="flex items-center gap-3 px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-white font-black transition-all hover:scale-105 active:scale-95 uppercase tracking-widest text-[10px]"
          >
            Read More Articles
            <ArrowLeft className="w-4 h-4 rotate-180" />
          </Link>
        </div>
      </div>
    </div>
  );
}
