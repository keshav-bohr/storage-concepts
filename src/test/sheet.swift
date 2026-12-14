// Puts screenshots on one sheet. sheet <out> <columns> <width> <files...>
import AppKit
let a=CommandLine.arguments;let c=Int(a[2])!,w=Double(a[3])!;let f=a.dropFirst(4).compactMap{NSImage(contentsOfFile:$0)};let h=w*f[0].size.height/f[0].size.width;let r=(f.count+c-1)/c
let rep=NSBitmapImageRep(bitmapDataPlanes:nil,pixelsWide:Int(w)*c,pixelsHigh:Int(h)*r,bitsPerSample:8,samplesPerPixel:4,hasAlpha:true,isPlanar:false,colorSpaceName:.deviceRGB,bytesPerRow:0,bitsPerPixel:0)!
NSGraphicsContext.current=NSGraphicsContext(bitmapImageRep:rep)
for(i,m) in f.enumerated(){m.draw(in:NSRect(x:Double(i%c)*w,y:Double(r-1-i/c)*h,width:w-4,height:h-4))}
try! rep.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:a[1]))
