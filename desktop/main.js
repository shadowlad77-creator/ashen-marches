const {app,BrowserWindow,Menu,shell}=require('electron');
const path=require('path');
// Updates: on start, look for a newer release on GitHub, download it quietly,
// and install it when the player closes the game (so the next start is the new version).
function checkForUpdates(){
  if(!app.isPackaged)return;
  try{
    const {autoUpdater}=require('electron-updater');
    autoUpdater.autoDownload=true;
    autoUpdater.autoInstallOnAppQuit=true;
    autoUpdater.on('error',()=>{}); // offline, or no release reachable: just play the installed version
    autoUpdater.checkForUpdates().catch(()=>{});
  }catch(e){}
}
function open(){
  const win=new BrowserWindow({width:1280,height:800,minWidth:800,minHeight:500,backgroundColor:'#120a06',title:'Ashen Marches',
    icon:path.join(__dirname,'build','icon.png'),autoHideMenuBar:true,
    webPreferences:{contextIsolation:true,sandbox:true,nodeIntegration:false,backgroundThrottling:false}});
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname,'game','index.html'));
  // F11 toggles full screen, as players expect from a PC game
  win.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&i.key==='F11'){win.setFullScreen(!win.isFullScreen());e.preventDefault();}});
  // links (such as the share link) open in the player's own browser
  win.webContents.setWindowOpenHandler(({url})=>{if(/^https?:/.test(url))shell.openExternal(url);return{action:'deny'};});
  win.webContents.on('will-navigate',(e,url)=>{if(/^https?:/.test(url)){e.preventDefault();shell.openExternal(url);}});
}
app.whenReady().then(()=>{open();checkForUpdates();});
app.on('window-all-closed',()=>app.quit());
