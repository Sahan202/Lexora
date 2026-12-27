import * as tf from "@tensorflow/tfjs";
import coco from "@tensorflow-models/coco-ssd";

await tf.setBackend("cpu");
await tf.ready();
const model = await coco.load({ base: "mobilenet_v2" });
const image = tf.zeros([128, 128, 3], "int32");
try {
  const results = await model.detect(image, 8, 0.5);
  if (!Array.isArray(results)) throw new Error("Invalid detection result");
  console.log("Free model download and CPU inference passed; blank test image detections:", results.length);
} finally {
  image.dispose();
  model.dispose();
}
