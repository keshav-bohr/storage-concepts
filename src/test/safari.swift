// Runs the page in Safari's engine: safari <index.html> <outdir>
import WebKit
import AppKit
let app=NSApplication.shared;app.setActivationPolicy(.accessory)
let f=URL(fileURLWithPath:CommandLine.arguments[1]),out=CommandLine.arguments[2]
let w=NSWindow(contentRect:NSRect(x:40,y:40,width:1280,height:860),styleMask:[.titled],backing:.buffered,defer:false);let v=WKWebView(frame:w.contentView!.bounds);w.contentView!.addSubview(v);w.orderFrontRegardless()
v.loadFileURL(URL(string:f.absoluteString+"#hw")!,allowingReadAccessTo:f.deletingLastPathComponent())
let tabs=[("hw",5),("f-dr",6),("journey",6),("raid",3)]
func js(_ t:String,_ i:Int)->String{"""
window.E=window.E||[];window.onerror=m=>E.push(m);window.addEventListener('unhandledrejection',e=>{if(!(e.reason instanceof Cancel))E.push(String(e.reason));});
const W=ms=>new Promise(r=>setTimeout(r,ms));show(TOPICS.findIndex(T=>T.id==='\(t)'));await W(500);await goStep(\(i)-1);await W(300);await goStep(\(i));await W(900);let n=0,go=true;const c=()=>{n++;go&&requestAnimationFrame(c)};c();await W(1000);go=false;return '\(t) step '+P.i+' done '+P.done+' 3D '+!$('s3').hidden+' fps '+n+' low '+(V3.S&&V3.S.low)+' errors '+JSON.stringify(E);
"""}
func run(_ k:Int){if k>=tabs.count{exit(0)};let(t,i)=tabs[k];v.callAsyncJavaScript(js(t,i),arguments:[:],in:nil,in:.page){r in switch r{case .success(let s):print(s);case .failure(let e):print("FAIL",t,e)}
 v.takeSnapshot(with:nil){m,_ in if let m=m{try? NSBitmapImageRep(data:m.tiffRepresentation!)!.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:out+"/saf-\(t).png"))};run(k+1)}}}
DispatchQueue.main.asyncAfter(deadline:.now()+3){run(0)}
DispatchQueue.main.asyncAfter(deadline:.now()+90){print("timeout");exit(1)}
app.run()
