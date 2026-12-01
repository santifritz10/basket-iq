(function(){
  var user={id:"u-1",email:"coach@example.com",user_metadata:{full_name:"Coach Prueba",username:"coach"}};
  var session={access_token:"tok",user:user};
  function builder(){
    var single=false;
    var b={};
    ["select","eq","in","order","limit","upsert","insert","update","delete","neq","gte","lte","is","match","range","filter","or"].forEach(function(m){b[m]=function(){return b;};});
    b.maybeSingle=function(){single=true;return b;};
    b.single=function(){single=true;return b;};
    b.then=function(res,rej){return Promise.resolve({data:single?{username:"coach",full_name:"Coach Prueba"}:[],error:null}).then(res,rej);};
    return b;
  }
  window.supabase={createClient:function(){return {
    auth:{getUser:function(){return Promise.resolve({data:{user:user},error:null});},
          getSession:function(){return Promise.resolve({data:{session:session},error:null});},
          onAuthStateChange:function(){return {data:{subscription:{unsubscribe:function(){}}}};}},
    from:function(){return builder();},
    channel:function(){var c={on:function(){return c;},subscribe:function(){return c;}};return c;},
    removeChannel:function(){},
    storage:{from:function(){return {};}}
  };}};
})();
