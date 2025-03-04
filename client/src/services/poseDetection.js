import * as poseDetection from '@tensorflow-models/pose-detection';
import '@tensorflow/tfjs-backend-webgl';

// Initialize the detector
let detector = null;

// Configuration for the pose detector
const config = {
  modelType: 'MoveNet',
  modelConfig: {
    modelType: 'SINGLEPOSE_LIGHTNING',
    enableSmoothing: true,
  },
};

/**
 * Initialize the pose detector
 * @returns {Promise<void>}
 */
export const initPoseDetector = async () => {
  if (detector) return;
  
  try {
    // Create the detector
    detector = await poseDetection.createDetector(
      poseDetection.SupportedModels.MoveNet,
      config.modelConfig
    );
    
    console.log('Pose detector initialized successfully');
  } catch (error) {
    console.error('Error initializing pose detector:', error);
    throw error;
  }
};

/**
 * Detect poses in an image or video frame
 * @param {HTMLImageElement|HTMLVideoElement|HTMLCanvasElement} image - The image or video frame to detect poses in
 * @returns {Promise<Array>} - Array of detected poses
 */
export const detectPoses = async (image) => {
  if (!detector) {
    await initPoseDetector();
  }
  
  try {
    // Detect poses
    const poses = await detector.estimatePoses(image);
    return poses;
  } catch (error) {
    console.error('Error detecting poses:', error);
    throw error;
  }
};

/**
 * Draw the detected poses on a canvas
 * @param {Array} poses - Array of detected poses
 * @param {CanvasRenderingContext2D} ctx - Canvas context to draw on
 * @param {number} videoWidth - Width of the video
 * @param {number} videoHeight - Height of the video
 */
export const drawPoses = (poses, ctx, videoWidth, videoHeight) => {
  if (!poses || !ctx) return;
  
  // Clear the canvas
  ctx.clearRect(0, 0, videoWidth, videoHeight);
  
  // Draw each pose
  poses.forEach((pose) => {
    drawKeypoints(pose.keypoints, ctx);
    drawSkeleton(pose.keypoints, ctx);
  });
};

/**
 * Draw the keypoints on a canvas
 * @param {Array} keypoints - Array of keypoints
 * @param {CanvasRenderingContext2D} ctx - Canvas context to draw on
 */
const drawKeypoints = (keypoints, ctx) => {
  const keypointColors = {
    nose: '#FF0000',
    left_eye: '#FF3300',
    right_eye: '#FF6600',
    left_ear: '#FF9900',
    right_ear: '#FFCC00',
    left_shoulder: '#FFFF00',
    right_shoulder: '#CCFF00',
    left_elbow: '#99FF00',
    right_elbow: '#66FF00',
    left_wrist: '#33FF00',
    right_wrist: '#00FF00',
    left_hip: '#00FF33',
    right_hip: '#00FF66',
    left_knee: '#00FF99',
    right_knee: '#00FFCC',
    left_ankle: '#00FFFF',
    right_ankle: '#00CCFF',
  };
  
  keypoints.forEach((keypoint) => {
    if (keypoint.score > 0.3) {
      const { x, y } = keypoint;
      
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, 2 * Math.PI);
      ctx.fillStyle = keypointColors[keypoint.name] || '#00FF00';
      ctx.fill();
    }
  });
};

/**
 * Draw the skeleton on a canvas
 * @param {Array} keypoints - Array of keypoints
 * @param {CanvasRenderingContext2D} ctx - Canvas context to draw on
 */
const drawSkeleton = (keypoints, ctx) => {
  const connections = [
    ['nose', 'left_eye'],
    ['nose', 'right_eye'],
    ['left_eye', 'left_ear'],
    ['right_eye', 'right_ear'],
    ['left_shoulder', 'right_shoulder'],
    ['left_shoulder', 'left_elbow'],
    ['right_shoulder', 'right_elbow'],
    ['left_elbow', 'left_wrist'],
    ['right_elbow', 'right_wrist'],
    ['left_shoulder', 'left_hip'],
    ['right_shoulder', 'right_hip'],
    ['left_hip', 'right_hip'],
    ['left_hip', 'left_knee'],
    ['right_hip', 'right_knee'],
    ['left_knee', 'left_ankle'],
    ['right_knee', 'right_ankle'],
  ];
  
  // Create a map of keypoints by name for easy lookup
  const keypointMap = {};
  keypoints.forEach((keypoint) => {
    keypointMap[keypoint.name] = keypoint;
  });
  
  // Draw the connections
  connections.forEach(([start, end]) => {
    const startKeypoint = keypointMap[start];
    const endKeypoint = keypointMap[end];
    
    if (startKeypoint && endKeypoint && startKeypoint.score > 0.3 && endKeypoint.score > 0.3) {
      ctx.beginPath();
      ctx.moveTo(startKeypoint.x, startKeypoint.y);
      ctx.lineTo(endKeypoint.x, endKeypoint.y);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#00FF00';
      ctx.stroke();
    }
  });
};

/**
 * Analyze the form of an exercise based on detected poses
 * @param {Array} poses - Array of detected poses
 * @param {string} exerciseType - Type of exercise to analyze
 * @returns {Object} - Analysis results
 */
export const analyzeForm = (poses, exerciseType) => {
  if (!poses || poses.length === 0) {
    return { isCorrect: false, feedback: 'No pose detected' };
  }
  
  const pose = poses[0]; // Use the first detected pose
  
  switch (exerciseType) {
    case 'squat':
      return analyzeSquat(pose);
    case 'pushup':
      return analyzePushup(pose);
    case 'plank':
      return analyzePlank(pose);
    default:
      return { isCorrect: false, feedback: 'Unsupported exercise type' };
  }
};

/**
 * Analyze the form of a squat
 * @param {Object} pose - Detected pose
 * @returns {Object} - Analysis results
 */
const analyzeSquat = (pose) => {
  const keypoints = pose.keypoints;
  const keypointMap = {};
  keypoints.forEach((keypoint) => {
    keypointMap[keypoint.name] = keypoint;
  });
  
  // Extract relevant keypoints
  const leftHip = keypointMap.left_hip;
  const rightHip = keypointMap.right_hip;
  const leftKnee = keypointMap.left_knee;
  const rightKnee = keypointMap.right_knee;
  const leftAnkle = keypointMap.left_ankle;
  const rightAnkle = keypointMap.right_ankle;
  const leftShoulder = keypointMap.left_shoulder;
  const rightShoulder = keypointMap.right_shoulder;
  
  // Check if all required keypoints are detected with sufficient confidence
  if (
    !leftHip || !rightHip || !leftKnee || !rightKnee || !leftAnkle || !rightAnkle ||
    !leftShoulder || !rightShoulder ||
    leftHip.score < 0.3 || rightHip.score < 0.3 || leftKnee.score < 0.3 || rightKnee.score < 0.3 ||
    leftAnkle.score < 0.3 || rightAnkle.score < 0.3 || leftShoulder.score < 0.3 || rightShoulder.score < 0.3
  ) {
    return { isCorrect: false, feedback: 'Cannot detect all required body parts. Please adjust your position.' };
  }
  
  // Calculate angles
  const leftKneeAngle = calculateAngle(leftHip, leftKnee, leftAnkle);
  const rightKneeAngle = calculateAngle(rightHip, rightKnee, rightAnkle);
  const kneeAngle = (leftKneeAngle + rightKneeAngle) / 2;
  
  // Check if the knees are bent enough for a squat
  if (kneeAngle > 150) {
    return { isCorrect: false, feedback: 'Bend your knees more to reach a proper squat depth.' };
  }
  
  // Check if the knees are not bent too much
  if (kneeAngle < 70) {
    return { isCorrect: false, feedback: 'Your knees are bent too much. Don\'t go too deep in the squat.' };
  }
  
  // Check if the back is straight
  const backAngle = calculateAngle(
    { x: (leftShoulder.x + rightShoulder.x) / 2, y: (leftShoulder.y + rightShoulder.y) / 2 },
    { x: (leftHip.x + rightHip.x) / 2, y: (leftHip.y + rightHip.y) / 2 },
    { x: (leftKnee.x + rightKnee.x) / 2, y: (leftKnee.y + rightKnee.y) / 2 }
  );
  
  if (backAngle < 150) {
    return { isCorrect: false, feedback: 'Keep your back straighter during the squat.' };
  }
  
  return { isCorrect: true, feedback: 'Good squat form!' };
};

/**
 * Analyze the form of a pushup
 * @param {Object} pose - Detected pose
 * @returns {Object} - Analysis results
 */
const analyzePushup = (pose) => {
  const keypoints = pose.keypoints;
  const keypointMap = {};
  keypoints.forEach((keypoint) => {
    keypointMap[keypoint.name] = keypoint;
  });
  
  // Extract relevant keypoints
  const leftShoulder = keypointMap.left_shoulder;
  const rightShoulder = keypointMap.right_shoulder;
  const leftElbow = keypointMap.left_elbow;
  const rightElbow = keypointMap.right_elbow;
  const leftWrist = keypointMap.left_wrist;
  const rightWrist = keypointMap.right_wrist;
  const leftHip = keypointMap.left_hip;
  const rightHip = keypointMap.right_hip;
  const leftKnee = keypointMap.left_knee;
  const rightKnee = keypointMap.right_knee;
  const leftAnkle = keypointMap.left_ankle;
  const rightAnkle = keypointMap.right_ankle;
  
  // Check if all required keypoints are detected with sufficient confidence
  if (
    !leftShoulder || !rightShoulder || !leftElbow || !rightElbow || !leftWrist || !rightWrist ||
    !leftHip || !rightHip || !leftKnee || !rightKnee || !leftAnkle || !rightAnkle ||
    leftShoulder.score < 0.3 || rightShoulder.score < 0.3 || leftElbow.score < 0.3 || rightElbow.score < 0.3 ||
    leftWrist.score < 0.3 || rightWrist.score < 0.3 || leftHip.score < 0.3 || rightHip.score < 0.3 ||
    leftKnee.score < 0.3 || rightKnee.score < 0.3 || leftAnkle.score < 0.3 || rightAnkle.score < 0.3
  ) {
    return { isCorrect: false, feedback: 'Cannot detect all required body parts. Please adjust your position.' };
  }
  
  // Calculate angles
  const leftElbowAngle = calculateAngle(leftShoulder, leftElbow, leftWrist);
  const rightElbowAngle = calculateAngle(rightShoulder, rightElbow, rightWrist);
  const elbowAngle = (leftElbowAngle + rightElbowAngle) / 2;
  
  // Check if the elbows are bent enough for a pushup
  if (elbowAngle > 120) {
    return { isCorrect: false, feedback: 'Bend your elbows more to reach a proper pushup depth.' };
  }
  
  // Check if the elbows are not bent too much
  if (elbowAngle < 70) {
    return { isCorrect: false, feedback: 'Your elbows are bent too much. Don\'t go too deep in the pushup.' };
  }
  
  // Check if the body is straight
  const bodyAngle = calculateAngle(
    { x: (leftShoulder.x + rightShoulder.x) / 2, y: (leftShoulder.y + rightShoulder.y) / 2 },
    { x: (leftHip.x + rightHip.x) / 2, y: (leftHip.y + rightHip.y) / 2 },
    { x: (leftAnkle.x + rightAnkle.x) / 2, y: (leftAnkle.y + rightAnkle.y) / 2 }
  );
  
  if (bodyAngle < 160) {
    return { isCorrect: false, feedback: 'Keep your body straight during the pushup.' };
  }
  
  return { isCorrect: true, feedback: 'Good pushup form!' };
};

/**
 * Analyze the form of a plank
 * @param {Object} pose - Detected pose
 * @returns {Object} - Analysis results
 */
const analyzePlank = (pose) => {
  const keypoints = pose.keypoints;
  const keypointMap = {};
  keypoints.forEach((keypoint) => {
    keypointMap[keypoint.name] = keypoint;
  });
  
  // Extract relevant keypoints
  const leftShoulder = keypointMap.left_shoulder;
  const rightShoulder = keypointMap.right_shoulder;
  const leftElbow = keypointMap.left_elbow;
  const rightElbow = keypointMap.right_elbow;
  const leftWrist = keypointMap.left_wrist;
  const rightWrist = keypointMap.right_wrist;
  const leftHip = keypointMap.left_hip;
  const rightHip = keypointMap.right_hip;
  const leftKnee = keypointMap.left_knee;
  const rightKnee = keypointMap.right_knee;
  const leftAnkle = keypointMap.left_ankle;
  const rightAnkle = keypointMap.right_ankle;
  
  // Check if all required keypoints are detected with sufficient confidence
  if (
    !leftShoulder || !rightShoulder || !leftElbow || !rightElbow || !leftWrist || !rightWrist ||
    !leftHip || !rightHip || !leftKnee || !rightKnee || !leftAnkle || !rightAnkle ||
    leftShoulder.score < 0.3 || rightShoulder.score < 0.3 || leftElbow.score < 0.3 || rightElbow.score < 0.3 ||
    leftWrist.score < 0.3 || rightWrist.score < 0.3 || leftHip.score < 0.3 || rightHip.score < 0.3 ||
    leftKnee.score < 0.3 || rightKnee.score < 0.3 || leftAnkle.score < 0.3 || rightAnkle.score < 0.3
  ) {
    return { isCorrect: false, feedback: 'Cannot detect all required body parts. Please adjust your position.' };
  }
  
  // Check if the body is straight
  const bodyAngle = calculateAngle(
    { x: (leftShoulder.x + rightShoulder.x) / 2, y: (leftShoulder.y + rightShoulder.y) / 2 },
    { x: (leftHip.x + rightHip.x) / 2, y: (leftHip.y + rightHip.y) / 2 },
    { x: (leftAnkle.x + rightAnkle.x) / 2, y: (leftAnkle.y + rightAnkle.y) / 2 }
  );
  
  if (bodyAngle < 160) {
    return { isCorrect: false, feedback: 'Keep your body straight during the plank.' };
  }
  
  // Check if the elbows are at the correct angle
  const leftElbowAngle = calculateAngle(leftShoulder, leftElbow, leftWrist);
  const rightElbowAngle = calculateAngle(rightShoulder, rightElbow, rightWrist);
  const elbowAngle = (leftElbowAngle + rightElbowAngle) / 2;
  
  if (elbowAngle > 110 || elbowAngle < 70) {
    return { isCorrect: false, feedback: 'Position your elbows correctly under your shoulders.' };
  }
  
  return { isCorrect: true, feedback: 'Good plank form!' };
};

/**
 * Calculate the angle between three points
 * @param {Object} p1 - First point
 * @param {Object} p2 - Second point (vertex)
 * @param {Object} p3 - Third point
 * @returns {number} - Angle in degrees
 */
const calculateAngle = (p1, p2, p3) => {
  const radians = Math.atan2(p3.y - p2.y, p3.x - p2.x) - Math.atan2(p1.y - p2.y, p1.x - p2.x);
  let angle = Math.abs(radians * 180.0 / Math.PI);
  
  if (angle > 180.0) {
    angle = 360.0 - angle;
  }
  
  return angle;
};

export default {
  initPoseDetector,
  detectPoses,
  drawPoses,
  analyzeForm,
};
