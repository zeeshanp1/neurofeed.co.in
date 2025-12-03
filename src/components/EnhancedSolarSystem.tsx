import React, { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Trail, Html } from '@react-three/drei';
import * as THREE from 'three';

const Planet = ({ distance, size, color, speed, offset, name, onClick }: {
    distance: number;
    size: number;
    color: string;
    speed: number;
    offset: number;
    name: string;
    onClick: () => void;
}) => {
    const ref = useRef<THREE.Mesh>(null);
    const [hovered, setHovered] = useState(false);

    useFrame(({ clock }) => {
        if (ref.current) {
            const t = clock.getElapsedTime() * speed + offset;
            ref.current.position.x = Math.cos(t) * distance;
            ref.current.position.z = Math.sin(t) * distance;

            // Gentle rotation
            ref.current.rotation.y += 0.01;
        }
    });

    return (
        <group>
            <mesh
                ref={ref}
                onClick={onClick}
                onPointerOver={() => setHovered(true)}
                onPointerOut={() => setHovered(false)}
            >
                <sphereGeometry args={[size, 32, 32]} />
                <meshStandardMaterial
                    color={color}
                    emissive={color}
                    emissiveIntensity={hovered ? 0.5 : 0.2}
                    roughness={0.5}
                    metalness={0.1}
                />
                {hovered && (
                    <Html distanceFactor={10}>
                        <div style={{
                            background: 'rgba(0,0,0,0.8)',
                            color: 'white',
                            padding: '8px 12px',
                            borderRadius: '8px',
                            fontSize: '14px',
                            whiteSpace: 'nowrap',
                            backdropFilter: 'blur(10px)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            pointerEvents: 'none',
                        }}>
                            {name}
                        </div>
                    </Html>
                )}
            </mesh>
            {/* Orbit Ring */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[distance - 0.05, distance + 0.05, 64]} />
                <meshBasicMaterial color="#ffffff" opacity={0.15} transparent side={THREE.DoubleSide} />
            </mesh>
        </group>
    );
};

const Sun = () => {
    const ref = useRef<THREE.Mesh>(null);

    useFrame(({ clock }) => {
        if (ref.current) {
            const pulse = Math.sin(clock.getElapsedTime() * 0.5) * 0.1 + 1;
            ref.current.scale.setScalar(pulse);
        }
    });

    return (
        <mesh ref={ref}>
            <sphereGeometry args={[2.5, 32, 32]} />
            <meshStandardMaterial color="#ffcc00" emissive="#ffaa00" emissiveIntensity={2} />
            <pointLight intensity={2.5} distance={100} decay={2} color="#ffaa00" />
        </mesh>
    );
};

const Comet = () => {
    const ref = useRef<THREE.Mesh>(null);
    useFrame(({ clock }) => {
        if (ref.current) {
            const t = clock.getElapsedTime() * 0.3;
            ref.current.position.x = Math.cos(t) * 35;
            ref.current.position.y = Math.sin(t * 2) * 5;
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

// Asteroid Belt
const AsteroidBelt = () => {
    const count = 200;
    const positions = useMemo(() => {
        const arr = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const radius = 12 + Math.random() * 2;
            arr[i * 3] = Math.cos(angle) * radius;
            arr[i * 3 + 1] = (Math.random() - 0.5) * 0.5;
            arr[i * 3 + 2] = Math.sin(angle) * radius;
        }
        return arr;
    }, []);

    return (
        <points>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    count={count}
                    array={positions}
                    itemSize={3}
                />
            </bufferGeometry>
            <pointsMaterial size={0.05} color="#888" sizeAttenuation />
        </points>
    );
};

// Shooting Stars
const ShootingStars = () => {
    const ref = useRef<THREE.Points>(null);

    useFrame(({ clock }) => {
        if (ref.current) {
            ref.current.rotation.y = clock.getElapsedTime() * 0.05;
        }
    });

    const count = 50;
    const positions = useMemo(() => {
        const arr = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            arr[i * 3] = (Math.random() - 0.5) * 100;
            arr[i * 3 + 1] = (Math.random() - 0.5) * 100;
            arr[i * 3 + 2] = (Math.random() - 0.5) * 100;
        }
        return arr;
    }, []);

    return (
        <points ref={ref}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    count={count}
                    array={positions}
                    itemSize={3}
                />
            </bufferGeometry>
            <pointsMaterial size={0.2} color="#fff" transparent opacity={0.8} />
        </points>
    );
};

const EnhancedSolarSystem = ({ onPlanetClick }: { onPlanetClick?: (name: string) => void }) => {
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
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: -1,
            pointerEvents: 'none'
        }}>
            <Canvas
                camera={{ position: [0, 20, 25], fov: 45 }}
                gl={{ antialias: true, alpha: true }}
                style={{ background: 'linear-gradient(to bottom, #000000, #0a0a1a)' }}
            >
                <ambientLight intensity={0.15} />
                <Stars radius={120} depth={60} count={7000} factor={5} saturation={0} fade speed={1.5} />
                <ShootingStars />
                <Sun />
                <Comet />
                <AsteroidBelt />
                {planets.map((planet, index) => (
                    <Planet
                        key={index}
                        {...planet}
                        onClick={() => onPlanetClick?.(planet.name)}
                    />
                ))}
                <OrbitControls
                    enableZoom={false}
                    enablePan={false}
                    autoRotate
                    autoRotateSpeed={0.3}
                    minPolarAngle={Math.PI / 4}
                    maxPolarAngle={Math.PI / 2.5}
                    enableDamping
                    dampingFactor={0.05}
                />
            </Canvas>
        </div>
    );
};

export default EnhancedSolarSystem;
