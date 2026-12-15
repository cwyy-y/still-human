
(() => {
  const files = {"index.pck":[["988acd176f329c6f1adb4dea.bin",7620436],["eca78aa66cd58507ee3e6257.bin",7889893],["893cce3a7efc5365010de209.bin",10077338],["53ae02008359cda88899a14a.bin",12562284],["718d7e876d13be716503b14a.bin",12573188],["cf27c5a9154acdbca7bb3f55.bin",12568144],["71055b44afcd3ea4166dfa5b.bin",12563038],["7c02967723c219c9c52ed323.bin",12567365],["8c33eda2019aa0912aecb6e7.bin",12568756],["e255ff0c9199b5d6e5faf115.bin",12560349],["5dd8d8884c961fe7b8d206a8.bin",12567647],["091fd0385d112b76c1f7cb14.bin",12559069],["6a2ce4a536ce29c52a54fdc4.bin",12372430],["a8df05828cadce7709abc293.bin",12248986],["ce20da9739a6fdf9d6fc1284.bin",10557328],["b08c15094be27dd50852a850.bin",11402506],["be8ee77c6290d3e4adae218f.bin",11780571],["e683a22bf4a13a884dc64ffa.bin",12481132],["800a3fdbebb8de4554c53738.bin",11067743],["74c4f781b788e44352a22555.bin",12071340],["9b9de214e1ca81eab844b1d1.bin",6290196],["5656195e277b87620fa56d76.bin",4863070]],"index.wasm":[["febeb24cfd6db5a47658f054.bin",3698074],["92dfd5f404d4b4da1cdea003.bin",2719205],["9d7be11b88c3441c5d1c84b4.bin",3354431],["ad63e896f9308ce1533b4583.bin",788217]]};
  const get = window.fetch.bind(window);
  async function part([url,size]) {
    for(let attempt=0;attempt<3;attempt++){
      try{
        const response=await get(url);
        if (!response.ok) throw Error('HTTP '+response.status);
        const payload=await response.blob();
        if(payload.size!==size)throw Error('Incomplete '+url);
        return payload;
      }catch(error){
        if(attempt===2)throw error;
        await new Promise(resolve=>setTimeout(resolve,800*(attempt+1)));
      }
    }
  }
  window.fetch=async (url,opts)=>{
    if(typeof url!=='string'||!Object.hasOwn(files,url))return get(url,opts);
    const queue=files[url].slice(),active=[];
    function fill(){while(queue.length&&active.length<4)active.push(part(queue.shift()).catch(error=>({error})))}
    fill();
    const stream=new ReadableStream({
      async pull(controller){
        if(!active.length){controller.close();return}
        const blob=await active.shift();fill();
        if(blob.error)throw blob.error;
        const reader=blob.stream().pipeThrough(new DecompressionStream('gzip')).getReader();
        for(;;){const {value,done}=await reader.read();if(done)break;controller.enqueue(value)}
      }
    });
    return new Response(stream,{headers:{'Content-Type':url.endsWith('.wasm')?'application/wasm':'application/octet-stream','Content-Length':String(GODOT_CONFIG.fileSizes[url])}});
  }
})();
