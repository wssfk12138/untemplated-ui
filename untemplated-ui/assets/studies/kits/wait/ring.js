var study_ring=(()=>{var g=Object.defineProperty;var f=(i,o,e)=>o in i?g(i,o,{enumerable:!0,configurable:!0,writable:!0,value:e}):i[o]=e;var s=(i,o,e)=>f(i,typeof o!="symbol"?o+"":o,e);var h=class extends HTMLElement{constructor(){super();s(this,"_propsToUpgrade",{});s(this,"shadow");s(this,"template");s(this,"defaultProps");s(this,"isAttached",!1);this.shadow=this.attachShadow({mode:"open"}),this.template=document.createElement("template")}storePropsToUpgrade(e){e.forEach((t=>{this.hasOwnProperty(t)&&this[t]!==void 0&&(this._propsToUpgrade[t]=this[t],delete this[t])}))}upgradeStoredProps(){Object.entries(this._propsToUpgrade).forEach((([e,t])=>{this.setAttribute(e,t)}))}reflect(e){e.forEach((t=>{Object.defineProperty(this,t,{set(r){"string,number".includes(typeof r)?this.setAttribute(t,r.toString()):this.removeAttribute(t)},get(){return this.getAttribute(t)}})}))}applyDefaultProps(e){this.defaultProps=e,Object.entries(e).forEach((([t,r])=>{this[t]=this[t]||r.toString()}))}};var p=":host{align-items:center;display:inline-flex;flex-shrink:0;height:var(--uib-size);justify-content:center;width:var(--uib-size)}:host([hidden]){display:none}.container{animation:rotate var(--uib-speed) linear infinite;height:var(--uib-size);overflow:visible;transform-origin:center;width:var(--uib-size);will-change:transform}.car{stroke:var(--uib-color);stroke-dasharray:1,200;stroke-dashoffset:0;stroke-linecap:round;animation:stretch calc(var(--uib-speed)*.75) ease-in-out infinite;will-change:stroke-dasharray,stroke-dashoffset}.car,.track{fill:none;transition:stroke .5s ease}.track{stroke:var(--uib-color);opacity:var(--uib-bg-opacity)}@keyframes rotate{to{transform:rotate(1turn)}}@keyframes stretch{0%{stroke-dasharray:0,150;stroke-dashoffset:0}50%{stroke-dasharray:75,150;stroke-dashoffset:-25}to{stroke-dashoffset:-99}}",c=class extends h{constructor(){super();s(this,"_attributes",["size","color","speed","stroke","bg-opacity"]);s(this,"size");s(this,"color");s(this,"speed");s(this,"stroke");s(this,"bg-opacity");this.storePropsToUpgrade(this._attributes),this.reflect(this._attributes)}static get observedAttributes(){return["size","color","stroke","speed","bg-opacity"]}connectedCallback(){this.upgradeStoredProps(),this.applyDefaultProps({size:40,color:"black",stroke:5,speed:2,"bg-opacity":0});let e=parseInt(this.size),t=parseInt(this.stroke),r=e/2,a=Math.max(0,e/2-t/2);this.template.innerHTML=`
      <svg
        class="container"
        viewBox="0 0 ${this.size} ${this.size}"
        height="${this.size}"
        width="${this.size}"
      >
        <circle
          class="track"
          cx="${r}"
          cy="${r}"
          r="${a}"
          pathlength="100"
          stroke-width="${this.stroke}px"
          fill="none"
        />
        <circle
          class="car"
          cx="${r}"
          cy="${r}"
          r="${a}"
          pathlength="100"
          stroke-width="${this.stroke}px"
          fill="none"
        />
      </svg>
      <style>
        :host{
          --uib-size: ${this.size}px;
          --uib-color: ${this.color};
          --uib-speed: ${this.speed}s;
          --uib-bg-opacity: ${this["bg-opacity"]};
        }
        ${p}
      </style>
    `,this.shadow.replaceChildren(this.template.content.cloneNode(!0))}attributeChangedCallback(){let e=this.shadow.querySelector("style"),t=this.shadow.querySelector("svg"),r=this.shadow.querySelectorAll("circle");if(!e)return;let a=parseInt(this.size),u=parseInt(this.stroke),l=String(a/2),b=String(Math.max(0,a/2-u/2));t.setAttribute("height",this.stroke),t.setAttribute("width",this.stroke),t.setAttribute("viewBox",`0 0 ${a} ${a}`),r.forEach((n=>{n.setAttribute("cx",l),n.setAttribute("cy",l),n.setAttribute("r",b),n.setAttribute("stroke-width",this.stroke)})),e.innerHTML=`
      :host{
        --uib-size: ${a}px;
        --uib-color: ${this.color};
        --uib-speed: ${this.speed}s;
        --uib-bg-opacity: ${this["bg-opacity"]};
      }
      ${p}
    `}},d={register:(i="l-ring")=>{customElements.get(i)||customElements.define(i,class extends c{})},element:c};d.register("study-ring");})();
