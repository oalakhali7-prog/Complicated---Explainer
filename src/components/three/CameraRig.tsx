import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import * as THREE from "three";

/** Sets the camera from props every render: state is a pure function of the frame. */
export const CameraRig: React.FC<{ position: [number, number, number]; target: [number, number, number]; fov?: number; near?: number; far?: number }> = ({ position, target, fov, near, far }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...position);
    if (fov) camera.fov = fov;
    if (near) camera.near = near;
    if (far) camera.far = far;
    camera.lookAt(new THREE.Vector3(...target));
    camera.updateProjectionMatrix();
  });
  return null;
};
