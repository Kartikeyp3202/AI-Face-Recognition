import * as faceapi from 'face-api.js'

async function loadModels() {
  const MODEL_URL = '/models'

  await Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
    faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
    faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
    faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
  ])
}


const video = document.getElementById('video')


function startVideo() {
  navigator.mediaDevices.getUserMedia({ video: true })
  .then(stream => {
    video.srcObject = stream
  })
  .catch(err => console.error(err))
}


loadModels().then(startVideo)


video.addEventListener('play', () => {

  const canvas = faceapi.createCanvasFromMedia(video)
  const container = document.querySelector('.video-container');
  container.appendChild(canvas);

  const displaySize = {
    width: video.width,
    height: video.height
  }

  faceapi.matchDimensions(canvas, displaySize)

  async function detectFrame() {
    const detections = await faceapi
    .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
    .withFaceLandmarks()
    .withFaceExpressions()

    const resizedDetections = faceapi.resizeResults(detections, displaySize)

    const context = canvas.getContext('2d')
    context.clearRect(0, 0, canvas.width, canvas.height)


    faceapi.draw.drawDetections(canvas, resizedDetections);
    faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);
    faceapi.draw.drawFaceExpressions(canvas, resizedDetections);

    requestAnimationFrame(detectFrame);

  }

  detectFrame()
})