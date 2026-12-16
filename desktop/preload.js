// Lets the game page show update news in its own style: it hears the update state and can ask to restart.
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('ashenUpdate',{
  onState:cb=>{ipcRenderer.on('update-state',(e,s)=>cb(s));},
  ready:()=>ipcRenderer.send('update-ui-ready'),
  restart:()=>ipcRenderer.send('update-restart')
});
