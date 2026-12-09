import sys, mediapipe as mp, numpy as np, cv2
from PIL import Image
from mediapipe.tasks import python as mpp
from mediapipe.tasks.python import vision
opt=vision.FaceLandmarkerOptions(base_options=mpp.BaseOptions(model_asset_path='/tmp/vh/face_landmarker.task'),output_face_blendshapes=True,num_faces=1,min_face_detection_confidence=0.2,min_face_presence_confidence=0.2)
det=vision.FaceLandmarker.create_from_options(opt)
for path in sys.argv[1:]:
    c=Image.open(path).convert('RGB')
    r=det.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=np.ascontiguousarray(np.asarray(c))))
    print(path,len(r.face_landmarks))
    if r.face_landmarks:
        L=np.array([[p.x*c.size[0],p.y*c.size[1],p.z*c.size[0]] for p in r.face_landmarks[0]])
        np.save(path[:-4]+'_lm.npy',L)
        a=np.asarray(c).copy()
        for x,y,_ in L: cv2.circle(a,(int(x),int(y)),2,(0,255,0),-1)
        Image.fromarray(a).save(path[:-4]+'_lm.png')
        print({b.category_name:round(b.score,2) for b in r.face_blendshapes[0] if b.score>0.15})
