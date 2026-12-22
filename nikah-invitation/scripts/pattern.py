"""Gold geometric pattern from the supplied navy stationery photo: AI 4x upscale (EDSR) then mirror-tiled so it repeats seamlessly."""
import cv2, numpy as np
im = cv2.imread("assets-source/stationery.jpg")[970:1150, 70:180]
sr = cv2.dnn_superres.DnnSuperResImpl_create(); sr.readModel("/tmp/sr/EDSR_x4.pb"); sr.setModel("edsr", 4)
up = sr.upsample(im)
top = np.hstack([up, up[:, ::-1]]); tile = np.vstack([top, top[::-1]])
cv2.imwrite("images/pattern.webp", tile, [cv2.IMWRITE_WEBP_QUALITY, 88])
print(im.shape, "->", up.shape, "tile", tile.shape)
