const languages=['en','pl','de','es','fr','it','pt']
function register(type,scoped){
  class HistoryCard extends HTMLElement {
    constructor(){
      super()
      this.attachShadow({mode:'open'})
    }
    getCardSize(){return 2}
    setConfig(config){
      if(scoped && !config.project?.trim())throw Error('project: …')
      this.config=config
      this.refresh()
    }
    set hass(value){
      const changed=this.ha?.connection!==value.connection
      this.ha=value
      if(changed)this.refresh()
      else this.draw()
    }
    connectedCallback(){
      this.refresh()
      this.timer=setInterval(()=>this.refresh(),30000)
    }
    disconnectedCallback(){
      clearInterval(this.timer)
      this.requestId=null
    }
    async refresh(){
      if(!this.isConnected||!this.ha||!this.config)return
      const token=this.requestId=Symbol()
      const connection=this.ha.connection
      if(connection!==this.connection || this.project!==this.config.project){
        this.connection=connection
        this.project=this.config.project
        this.data=null
        this.error=null
        this.draw()
      }
      try{
        const data=await this.ha.callWS({type:'project_history/summary',project:scoped?this.project:''})
        if(token!==this.requestId)return
        this.data=data.counts
        this.error=null
      }catch(error){
        if(token!==this.requestId)return
        this.data=null
        this.error=error.code==='unauthorized'?'denied':'unavailable'
      }
      this.draw()
    }
    draw(){
      if(!this.config||!this.ha)return
      const lang=(this.ha.locale?.language||this.ha.language||'en').split(/[-_]/)[0]
      const key=JSON.stringify([lang,this.data,this.error,this.config])
      if(key===this.lastKey)return
      this.lastKey=key
      const t=name=>labels[name][languages.indexOf(lang)]??labels[name][0]
      const card=document.createElement('ha-card')
      const title=document.createElement('h2')
      title.textContent=this.config.title || (scoped?this.config.project:'Project History')
      card.append(title)
      const grid=document.createElement('div')
      if(this.data){
        for(const name of ['todos','warnings','logs']){
          const cell=document.createElement('section')
          const number=document.createElement('strong')
          number.textContent=this.data[name]
          cell.append(number,t(name))
          grid.append(cell)
        }
      }else grid.textContent=this.error?t(this.error):'…'
      const style=document.createElement('style')
      style.textContent=`
        ha-card{display:block;padding:16px}
        h2{margin:0 0 12px;font-size:1.13em;overflow-wrap:anywhere}
        div{display:flex;gap:8px}
        section{flex:1;min-width:0;text-align:center;padding:12px 4px;border-radius:12px;
          color:var(--primary-text-color);font-size:.92em;overflow-wrap:anywhere;background:#4b98e62b}
        section:nth-child(2){background:#f2814c2b}
        section:nth-child(3){background:#30b7862b}
        strong{display:block;font-size:1.7em;margin-bottom:4px}`
      card.append(grid)
      this.shadowRoot.replaceChildren(style,card)
    }
  }
  if(!customElements.get(type)){
    customElements.define(type,HistoryCard)
    window.customCards??=[]
    window.customCards.push({type,name:'Project History · '+(scoped?'Project':'System')})
  }
}
register('project-history-system',false)
register('project-history-project',true)
