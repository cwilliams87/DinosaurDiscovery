// Which renderer is on screen. The classic view is a 640x512 canvas; the modern view is a 1280x720 Phaser scene.
let game,cur='bbc';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
export const display={
  init(g){game=g;game.scene.getScene('iso').scene.setVisible(false);game.scene.getScene('iso').input.enabled=false},
  get current(){return cur},
  async show(which){
    if(which===cur)return;
    const f=document.getElementById('fade');f.style.opacity=1;await wait(220);
    const[w,h]=which==='iso'?[1280,720]:[640,512];
    game.scale.setGameSize(w,h);
    game.scene.getScene('bbc').scene.setVisible(which==='bbc');
    const iso=game.scene.getScene('iso');iso.scene.setVisible(which==='iso');iso.input.enabled=which==='iso';
    cur=which;document.body.dataset.view=which;
    await wait(60);f.style.opacity=0;
  },
  bbc:()=>display.show('bbc'),iso:()=>display.show('iso'),
};
