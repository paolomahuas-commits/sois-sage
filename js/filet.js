// Surfaces lisses tirées d'un champ (surface nets) : l'intérieur de la hotte, la main.
import * as T from 'three';
export function filet(col,f,b,p){ // col(x,z) : valeur de colonne calculée une fois ; f(c,x,y,z) < 0 à l'intérieur
  const[x0,y0,z0,x1,y1,z1]=b,nx=Math.ceil((x1-x0)/p)+1,ny=Math.ceil((y1-y0)/p)+1,nz=Math.ceil((z1-z0)/p)+1,F=new Float32Array(nx*ny*nz),id=(i,j,k)=>(k*nx+i)*ny+j;
  for(let k=0;k<nz;k++)for(let i=0;i<nx;i++){const x=x0+i*p,z=z0+k*p,c=col(x,z),o=id(i,0,k);for(let j=0;j<ny;j++)F[o+j]=f(c,x,y0+j*p,z)}
  const I=new Int32Array(nx*ny*nz).fill(-1),P=[],X=[];const E=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]],v=new Float32Array(8);
  for(let k=0;k<nz-1;k++)for(let i=0;i<nx-1;i++)for(let j=0;j<ny-1;j++){let m=0;for(let q=0;q<8;q++){v[q]=F[id(i+(q&1),j+(q>>1&1),k+(q>>2&1))];if(v[q]<0)m|=1<<q}if(!m||m===255)continue;let a=0,b=0,c=0,n=0;for(const[s,t]of E){const u=v[s],w=v[t];if(u<0===w<0)continue;const g=u/(u-w);a+=(s&1)+((t&1)-(s&1))*g;b+=(s>>1&1)+((t>>1&1)-(s>>1&1))*g;c+=(s>>2&1)+((t>>2&1)-(s>>2&1))*g;n++}I[id(i,j,k)]=P.length/3;P.push(x0+(i+a/n)*p,y0+(j+b/n)*p,z0+(k+c/n)*p)}
  const quad=(a,b,c,d,s)=>{if(a<0||b<0||c<0||d<0)return;s?X.push(a,b,c,a,c,d):X.push(a,c,b,a,d,c)};
  for(let k=1;k<nz-1;k++)for(let i=1;i<nx-1;i++)for(let j=1;j<ny-1;j++){const u=F[id(i,j,k)]<0;
    if(u!==F[id(i+1,j,k)]<0)quad(I[id(i,j-1,k-1)],I[id(i,j,k-1)],I[id(i,j,k)],I[id(i,j-1,k)],!u);
    if(u!==F[id(i,j+1,k)]<0)quad(I[id(i-1,j,k-1)],I[id(i-1,j,k)],I[id(i,j,k)],I[id(i,j,k-1)],!u);
    if(u!==F[id(i,j,k+1)]<0)quad(I[id(i-1,j-1,k)],I[id(i,j-1,k)],I[id(i,j,k)],I[id(i-1,j,k)],!u)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setIndex(X);g.computeVertexNormals();return g}
