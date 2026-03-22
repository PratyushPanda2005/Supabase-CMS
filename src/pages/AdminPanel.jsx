import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Trash2, Edit, Plus, Image as ImageIcon, CheckCircle, Loader, Type, FileText, UploadCloud, Tag, User } from 'lucide-react';

export default function AdminPanel() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  
  // Form State
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    category: '',
    author: '',
    image: null,
    imageUrl: ''
  });

  useEffect(() => {
    fetchPosts();
  }, []);

  async function fetchPosts() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPosts(data || []);
    } catch (err) {
      console.error('Error fetching posts:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Auto-generate slug from title if not editing
    if (name === 'title' && !isEditing) {
      setFormData(prev => ({
        ...prev,
        slug: value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
      }));
    }
  };

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({ ...prev, image: e.target.files[0] }));
    }
  };

  const resetForm = () => {
    setFormData({
      title: '', slug: '', excerpt: '', content: '', category: '', author: '', image: null, imageUrl: ''
    });
    setIsEditing(false);
    setEditId(null);
  };

  const handleEdit = (post) => {
    setFormData({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt || '',
      content: post.content,
      category: post.category || '',
      author: post.author || '',
      image: null,
      imageUrl: post.image_url
    });
    setIsEditing(true);
    setEditId(post.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id, imageUrl) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    try {
      setLoading(true);
      // Optional: Delete image from storage
      if (imageUrl && imageUrl.includes('supabase.co')) {
        const path = imageUrl.split('/').pop();
        await supabase.storage.from('blog-images').remove([path]);
      }
      
      const { error } = await supabase.from('posts').delete().eq('id', id);
      if (error) throw error;
      
      setMessage('Post deleted successfully!');
      fetchPosts();
    } catch (error) {
      console.error('Delete error:', error);
      alert('Error deleting post: ' + error.message);
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.slug || !formData.content) {
      alert('Title, Slug, and Content are required!');
      return;
    }

    try {
      setSaving(true);
      setMessage('Saving post...');
      let finalImageUrl = formData.imageUrl;

      if (formData.image) {
        setMessage('Uploading image...');
        const fileExt = formData.image.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('blog-images')
          .upload(fileName, formData.image);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('blog-images')
          .getPublicUrl(fileName);
          
        finalImageUrl = publicUrl;
      }

      const postData = {
        title: formData.title,
        slug: formData.slug,
        excerpt: formData.excerpt,
        content: formData.content,
        category: formData.category,
        author: formData.author,
        image_url: finalImageUrl,
        status: 'published',
        published_at: new Date().toISOString()
      };

      if (isEditing) {
        setMessage('Updating database record...');
        const { error } = await supabase
          .from('posts')
          .update(postData)
          .eq('id', editId);
        if (error) throw error;
        setMessage('Post updated successfully!');
      } else {
        setMessage('Creating database record...');
        const { error } = await supabase
          .from('posts')
          .insert([postData]);
        if (error) throw error;
        setMessage('Post created successfully!');
      }

      resetForm();
      fetchPosts();
    } catch (error) {
      console.error('Save error:', error);
      alert('Error saving post: ' + error.message);
      setMessage('');
    } finally {
      setSaving(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 pt-32 pb-20 px-6">
      <div className="max-w-6xl mx-auto space-y-12">
        
        <header className="mb-10 text-center">
          <h1 className="text-4xl md:text-5xl font-black bg-clip-text text-transparent bg-linear-to-r from-cyan-400 to-blue-500 tracking-tight">
            Dashboard
          </h1>
          <p className="text-slate-400 font-medium mt-2">Manage your global content network</p>
        </header>

        {message && (
          <div className="fixed top-24 right-6 z-50 bg-slate-900 border border-cyan-500/50 text-cyan-400 px-6 py-4 rounded-2xl shadow-[0_0_30px_rgba(6,182,212,0.2)] flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
            {saving ? <Loader className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
            <span className="font-bold text-sm uppercase tracking-widest">{message}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Form Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] backdrop-blur-xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-linear-to-br from-cyan-500/5 to-transparent pointer-events-none" />
              
              <div className="flex items-center justify-between border-b border-white/5 pb-6 mb-8">
                <h2 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                  <span className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/30">
                    {isEditing ? <Edit className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                  </span>
                  {isEditing ? 'Edit Article' : 'New Article'}
                </h2>
                {isEditing && (
                  <button onClick={resetForm} className="text-[10px] font-black uppercase text-slate-400 hover:text-white transition-colors tracking-widest bg-white/5 px-4 py-2 rounded-full border border-white/10">
                    Cancel Edit
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                {/* Image Upload */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-4">Cover Image</label>
                  <label className="block w-full border-2 border-dashed border-white/10 hover:border-cyan-500/50 hover:bg-white/5 rounded-[2rem] p-8 text-center cursor-pointer transition-all group/upload bg-black/20">
                    <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                    {formData.image ? (
                      <div className="space-y-2">
                        <div className="w-16 h-16 bg-cyan-500/20 rounded-2xl mx-auto flex items-center justify-center border border-cyan-500/30">
                          <ImageIcon className="w-8 h-8 text-cyan-400" />
                        </div>
                        <p className="text-sm font-bold text-white max-w-[200px] truncate mx-auto">{formData.image.name}</p>
                      </div>
                    ) : formData.imageUrl ? (
                      <div className="relative aspect-video rounded-2xl overflow-hidden border border-white/10 mx-auto">
                        <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover opacity-80 group-hover/upload:opacity-100 transition-opacity" />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover/upload:opacity-100 transition-opacity">
                          <span className="bg-white/10 px-4 py-2 rounded-full text-xs font-bold text-white backdrop-blur-md">Change Image</span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="w-16 h-16 bg-white/5 rounded-2xl mx-auto flex items-center justify-center border border-white/10 group-hover/upload:border-cyan-500/30 group-hover/upload:text-cyan-400 text-slate-500 transition-all">
                          <UploadCloud className="w-8 h-8" />
                        </div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Upload Cover</p>
                      </div>
                    )}
                  </label>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2 ml-4">
                    <Type className="w-3.5 h-3.5" /> Title
                  </label>
                  <input
                    required
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="w-full bg-black/40 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-cyan-500/50 focus:bg-white/5 transition-all text-sm font-medium"
                    placeholder="Enter article title..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2 ml-4">
                    <FileText className="w-3.5 h-3.5" /> Slug URL
                  </label>
                  <input
                    required
                    type="text"
                    name="slug"
                    value={formData.slug}
                    onChange={handleInputChange}
                    className="w-full bg-black/40 border border-white/10 rounded-2xl px-6 py-4 text-slate-300 focus:outline-none focus:border-cyan-500/50 focus:bg-white/5 transition-all text-sm font-mono"
                    placeholder="article-url-slug"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2 ml-4">
                      <Tag className="w-3.5 h-3.5" /> Category
                    </label>
                    <input
                      type="text"
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-4 text-white focus:outline-none focus:border-cyan-500/50"
                      placeholder="e.g. Tutorial"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2 ml-4">
                      <User className="w-3.5 h-3.5" /> Author
                    </label>
                    <input
                      type="text"
                      name="author"
                      value={formData.author}
                      onChange={handleInputChange}
                      className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-4 text-white focus:outline-none focus:border-cyan-500/50"
                      placeholder="Author name"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-4">Short Excerpt</label>
                  <textarea
                    name="excerpt"
                    value={formData.excerpt}
                    onChange={handleInputChange}
                    rows="2"
                    className="w-full bg-black/40 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-cyan-500/50 resize-none text-sm"
                    placeholder="Brief summary for the listing..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-4">Full Content</label>
                  <textarea
                    required
                    name="content"
                    value={formData.content}
                    onChange={handleInputChange}
                    rows="8"
                    className="w-full bg-black/40 border border-white/10 rounded-2xl px-6 py-4 text-slate-200 focus:outline-none focus:border-cyan-500/50 resize-none font-medium leading-relaxed"
                    placeholder="Write your article content here..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-linear-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50 disabled:grayscale text-white font-black py-5 rounded-2xl transition-all active:scale-[0.98] shadow-xl shadow-cyan-500/20 uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-3"
                >
                  {saving ? (
                    <><Loader className="w-4 h-4 animate-spin" /> Processing...</>
                  ) : (
                    <><UploadCloud className="w-4 h-4" /> {isEditing ? 'Update Article' : 'Publish Article'}</>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* List Column */}
          <div className="lg:col-span-7">
            <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 min-h-[500px]">
              <div className="flex items-center justify-between mb-8 pb-6 border-b border-white/5">
                <h3 className="text-xl font-black text-white tracking-tight flex items-center gap-3">
                  <FileText className="w-6 h-6 text-cyan-500" />
                  Published Content
                </h3>
                <span className="text-[10px] font-black bg-cyan-500/20 text-cyan-400 px-4 py-2 rounded-full uppercase tracking-widest border border-cyan-500/20">
                  {posts.length} Total
                </span>
              </div>

              {loading && !posts.length ? (
                <div className="flex flex-col items-center justify-center h-64 opacity-50">
                  <Loader className="w-8 h-8 animate-spin text-cyan-500 mb-4" />
                  <p className="text-xs font-black uppercase tracking-widest text-slate-400">Loading Database...</p>
                </div>
              ) : posts.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 text-center rounded-[2rem] border-2 border-dashed border-white/10 bg-black/20">
                  <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mb-4">
                    <FileText className="w-8 h-8 text-slate-500" />
                  </div>
                  <p className="text-lg font-bold text-white mb-2">No Articles Found</p>
                  <p className="text-sm text-slate-400 font-medium max-w-xs">Create your first article using the form on the left to get started.</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[800px] overflow-y-auto pr-2 custom-scrollbar">
                  <style dangerouslySetInnerHTML={{__html: `
                    .custom-scrollbar::-webkit-scrollbar { width: 6px; }
                    .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255,255,255,0.02); border-radius: 10px; }
                    .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
                    .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(6,182,212,0.5); }
                  `}} />
                  
                  {posts.map((post) => (
                    <div key={post.id} className="flex items-center gap-6 p-4 rounded-3xl border border-white/5 bg-black/40 hover:bg-white/5 hover:border-white/10 transition-all group">
                      
                      <div className="w-24 h-24 shrink-0 rounded-2xl overflow-hidden bg-slate-900 border border-white/5 relative">
                        {post.image_url ? (
                          <img src={post.image_url} alt={post.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-600">
                            <ImageIcon className="w-8 h-8" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="text-[9px] font-black uppercase tracking-[0.2em] text-cyan-400 bg-cyan-400/10 px-2 py-0.5 rounded-full">
                            {post.category || 'Post'}
                          </span>
                          <span className="text-[10px] text-slate-500 font-bold truncate">/{post.slug}</span>
                        </div>
                        <h4 className="text-white font-bold text-lg truncate tracking-tight">{post.title}</h4>
                        <p className="text-slate-400 text-sm truncate mt-1">
                          {new Date(post.created_at).toLocaleDateString()} • {post.author || 'Admin'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 pr-4 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEdit(post)}
                          className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center hover:bg-blue-500 hover:text-white transition-colors border border-blue-500/20 shadow-lg shadow-blue-500/10"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(post.id, post.image_url)}
                          className="w-10 h-10 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors border border-red-500/20 shadow-lg shadow-red-500/10"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
