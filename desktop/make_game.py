"""Turn the live single-file game into the desktop copy: local fonts, and image saving without Claude."""
import sys
src=sys.argv[1] if len(sys.argv)>1 else '/home/user/am/index.html'
s=open(src).read()
link='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Grenze+Gotisch:wght@600;800&family=Alegreya+Sans:wght@500;800&display=swap">'
assert s.count(link)==1
s=s.replace(link,'<link rel="stylesheet" href="fonts.css">')
shim='''<script>/* desktop: saving the share picture goes through a normal file download */
window.ASHEN_DESKTOP=true;
window.claude={use:n=>n==='downloads'?Promise.resolve({save:({filename,data})=>new Promise(r=>{const u=URL.createObjectURL(data),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>{URL.revokeObjectURL(u);r();},1500);})}):Promise.reject(new Error('not available'))};
</script>'''
i=s.index('<head>')+len('<head>')
s=s[:i]+shim+s[i:]
open('game/index.html','w').write(s);print('ok',len(s))
