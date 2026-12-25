/* ابزار مستقل مدیریت عکس‌های محصولات دیار */
window.DIAR_IMAGE_TOOLS = {
  validate(file) {
    if (!file) return '';
    const allowed = ['image/jpeg','image/png','image/webp','image/gif'];
    if (!allowed.includes(file.type)) return 'فرمت عکس باید JPG، PNG، WEBP یا GIF باشد.';
    if (file.size > 5 * 1024 * 1024) return 'حجم عکس باید کمتر از ۵ مگابایت باشد.';
    return '';
  },
  async upload(file, client) {
    const problem=this.validate(file);
    if(problem) throw new Error(problem);
    const ext=(file.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg';
    const random=window.crypto?.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2);
    const path=`${Date.now()}-${random}.${ext}`;
    const {error}=await client.storage.from('menu-images').upload(path,file,{cacheControl:'3600',upsert:false,contentType:file.type});
    if(error) throw error;
    const {data}=client.storage.from('menu-images').getPublicUrl(path);
    return data.publicUrl;
  }
};
