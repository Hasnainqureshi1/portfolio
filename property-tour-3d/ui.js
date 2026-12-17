import {PHOTO_DATA} from "./scene-data.js";

export function createUI(actions){
  const $=id=>document.getElementById(id);
  const els={
    welcome:$("welcome"),pause:$("pause-panel"),loading:$("loading"),error:$("error-panel"),errorMessage:$("error-message"),roomName:$("room-name"),status:$("a11y-status"),
    photos:$("photos-dialog"),help:$("help-dialog"),photo:$("reference-photo"),photoRoom:$("photo-room-name"),photoCaption:$("photo-caption"),photoDescription:$("photo-description"),photoCount:$("photo-count"),quality:$("quality-select")
  };
  let room="living",photoIndex=0,lastDialogTrigger=null;

  function pauseForDialog(trigger){lastDialogTrigger=trigger;actions.pause("dialog")}
  function openDialog(dialog,trigger){pauseForDialog(trigger);if(typeof dialog.showModal==="function")dialog.showModal();else dialog.setAttribute("open","")}
  function closeFallback(dialog){dialog.removeAttribute("open");lastDialogTrigger?.focus()}
  function renderPhoto(){const list=PHOTO_DATA[room],item=list[photoIndex];els.photoRoom.textContent=room==="living"?"Living area":"Bedroom";els.photo.src=`./assets/reference/${item[0]}`;els.photo.alt=item[2];els.photoCaption.textContent=item[1];els.photoDescription.textContent=item[2];els.photoCount.textContent=`${photoIndex+1} of ${list.length}`}
  function openPhotos(trigger){room=actions.getRoom();photoIndex=0;renderPhoto();openDialog(els.photos,trigger)}

  $("enter-button").addEventListener("click",actions.enter);
  $("guided-button").addEventListener("click",actions.guided);
  $("resume-button").addEventListener("click",actions.enter);
  $("pause-button").addEventListener("click",()=>actions.pause("button"));
  $("reset-button").addEventListener("click",()=>actions.reset("living"));
  $("retry-button").addEventListener("click",()=>location.reload());
  $("photos-button").addEventListener("click",e=>openPhotos(e.currentTarget));
  $("error-photos-button").addEventListener("click",e=>openPhotos(e.currentTarget));
  $("help-button").addEventListener("click",e=>openDialog(els.help,e.currentTarget));
  $("photo-previous").addEventListener("click",()=>{photoIndex=(photoIndex-1+PHOTO_DATA[room].length)%PHOTO_DATA[room].length;renderPhoto()});
  $("photo-next").addEventListener("click",()=>{photoIndex=(photoIndex+1)%PHOTO_DATA[room].length;renderPhoto()});
  els.quality.addEventListener("change",()=>actions.setQuality(els.quality.value));
  document.querySelectorAll("[data-room]").forEach(button=>button.addEventListener("click",()=>actions.reset(button.dataset.room)));
  for(const dialog of [els.photos,els.help]){
    dialog.addEventListener("close",()=>{lastDialogTrigger?.focus();actions.dialogClosed()});
    dialog.addEventListener("cancel",()=>actions.pause("dialog"));
    dialog.querySelectorAll('[value="close"]').forEach(button=>button.addEventListener("click",()=>{if(!dialog.close)closeFallback(dialog)}));
  }
  return {
    ready(){els.loading.hidden=true},
    started(){els.welcome.hidden=true;els.pause.hidden=true},
    showPaused(show=true){els.pause.hidden=!show;els.welcome.hidden=true},
    setRoom(id){room=id;els.roomName.textContent=id==="living"?"Living area":"Bedroom";els.status.textContent=`Entered ${els.roomName.textContent}`},
    fail(message){els.loading.hidden=true;els.welcome.hidden=true;els.pause.hidden=true;els.error.hidden=false;els.errorMessage.textContent=message},
    announce(message){els.status.textContent=message}
  };
}
