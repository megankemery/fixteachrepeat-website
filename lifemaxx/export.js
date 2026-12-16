/* Local single-page PDF export from the existing high-resolution canvas. */
window.lifeMaxxDownload = async function(canvas, filename, pdf, landscape) {
  const blob = await new Promise(resolve => canvas.toBlob(resolve, pdf ? 'image/jpeg' : 'image/png', 0.96));
  if (!blob) throw new Error('Export unavailable');
  let output = blob;
  if (pdf) {
    const img = new Uint8Array(await blob.arrayBuffer());
    const enc = new TextEncoder(), chunks = [], offsets = [0];
    let length = 0;
    const add = v => { const b = typeof v === 'string' ? enc.encode(v) : v; chunks.push(b); length += b.length; };
    const obj = (n, body) => { offsets[n] = length; add(n+' 0 obj\n'); add(body); add('\nendobj\n'); };
    const w = landscape ? 792 : 612, h = landscape ? 612 : 792;
    const scale = Math.min((w-36)/canvas.width, (h-36)/canvas.height);
    const iw = canvas.width*scale, ih = canvas.height*scale;
    const cmd = 'q\n'+iw.toFixed(3)+' 0 0 '+ih.toFixed(3)+' '+((w-iw)/2).toFixed(3)+' '+((h-ih)/2).toFixed(3)+' cm\n/Im0 Do\nQ\n';
    add('%PDF-1.4\n');
    obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
    obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+w+' '+h+'] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
    offsets[4]=length; add('4 0 obj\n<< /Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+img.length+' >>\nstream\n'); add(img); add('\nendstream\nendobj\n');
    obj(5,'<< /Length '+enc.encode(cmd).length+' >>\nstream\n'+cmd+'endstream');
    const xref=length; add('xref\n0 6\n0000000000 65535 f \n'); for(let n=1;n<=5;n++) add(String(offsets[n]).padStart(10,'0')+' 00000 n \n');
    add('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
    output=new Blob(chunks,{type:'application/pdf'});
  }
  const url=URL.createObjectURL(output), a=document.createElement('a');
  a.href=url; a.download=filename+(pdf?'.pdf':'.png'); document.body.append(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
};
