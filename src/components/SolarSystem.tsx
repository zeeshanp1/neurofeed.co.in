import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Trail } from '@react-three/drei';
import * as THREE from 'three';

const Planet = ({ distance, size, color, speed, offset }: { distance: number, size: number, color: string, speed: number, offset: number }) => {
    const ref = useRef<THREE.Mesh>(null);

    useFrame(({ clock }) => {
        if (ref.current) {
            const t = clock.getElapsedTime() * speed + offset;
            ref.current.position.x = Math.cos(t) * distance;
            ref.current.position.z = Math.sin(t) * distance;
        }
    });

    return (
        <group>
            <mesh ref={ref}>
                <sphereGeometry args={[size, 32, 32]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.2} roughness={0.5} metalness={0.1} />
            </mesh>
            {/* Orbit Ring */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[distance - 0.05, distance + 0.05, 64]} />
                <meshBasicMaterial color="#ffffff" opacity={0.1} transparent side={THREE.DoubleSide} />
            </mesh>
        </group>
    );
};

const Sun = () => {
    return (
        <mesh>
            <sphereGeometry args={[2.5, 32, 32]} />
            <meshStandardMaterial color="#ffcc00" emissive="#ffaa00" emissiveIntensity={2} />
            <pointLight intensity={2} distance={100} decay={2} color="#ffaa00" />
        </mesh>
    );
};

const Comet = () => {
    const ref = useRef<THREE.Mesh>(null);
    useFrame(({ clock }) => {
        if (ref.current) {
            const t = clock.getElapsedTime() * 0.3;
            // Elliptical orbit for comet
            ref.current.position.x = Math.cos(t) * 35;
            ref.current.position.y = Math.sin(t * 2) * 5; // Inclination
            ref.current.position.z = Math.sin(t) * 20;
        }
    });

    return (
        <group>
            <Trail width={2} length={15} color={new THREE.Color(0.2, 0.8, 1)} attenuation={(t) => t * t}>
                <mesh ref={ref}>
                    <sphereGeometry args={[0.3, 16, 16]} />
                    <meshBasicMaterial color="#aaf" />
                </mesh>
            </Trail>
        </group>
    );
};

const SolarSystem = () => {
    const planets = useMemo(() => [
        { name: 'Mercury', distance: 4, size: 0.4, color: '#A5A5A5', speed: 0.8, offset: 0 },
        { name: 'Venus', distance: 6, size: 0.6, color: '#E3BB76', speed: 0.6, offset: 1 },
        { name: 'Earth', distance: 8, size: 0.65, color: '#22A6B3', speed: 0.5, offset: 2 },
        { name: 'Mars', distance: 10, size: 0.5, color: '#EB4D4B', speed: 0.4, offset: 3 },
        { name: 'Jupiter', distance: 14, size: 1.2, color: '#F9CA24', speed: 0.2, offset: 4 },
        { name: 'Saturn', distance: 18, size: 1.0, color: '#F0932B', speed: 0.15, offset: 5 },
        { name: 'Uranus', distance: 22, size: 0.8, color: '#7ED6DF', speed: 0.1, offset: 6 },
        { name: 'Neptune', distance: 25, size: 0.8, color: '#686DE0', speed: 0.08, offset: 7 },
        { name: 'Pluto', distance: 28, size: 0.3, color: '#95AFC0', speed: 0.05, offset: 8 },
    ], []);

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: -1, background: '#000000', pointerEvents: 'none' }}>
            <Canvas camera={{ position: [0, 20, 25], fov: 45 }}>
                <ambientLight intensity={0.1} />
                <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
                <Sun />
                <Comet />
                {planets.map((planet, index) => (
                    <Planet key={index} {...planet} />
                ))}
                <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} minPolarAngle={Math.PI / 4} maxPolarAngle={Math.PI / 2.5} />
            </Canvas>
        </div>
    );
};

export default SolarSystem;
