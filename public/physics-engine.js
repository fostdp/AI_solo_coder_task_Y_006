/**
 * 分子振动物理引擎 - 纯函数模块
 * 无状态、无副作用、可测试、可扩展
 */

const PhysicsEngine = {
    constants: {
        ROOM_TEMP: 300,
        BOLTZMANN_FACTOR: 8
    },

    calculateAmplitude(temperature, baseAmplitude = 1.0) {
        if (temperature <= 0) return 0;
        const tempFactor = Math.sqrt(temperature / this.constants.ROOM_TEMP);
        return baseAmplitude * tempFactor * this.constants.BOLTZMANN_FACTOR;
    },

    calculateVibrationOffset(atom, time, frequency = 1.0, amplitude = 1.0, temperature = 300) {
        const amp = this.calculateAmplitude(temperature, amplitude);
        const freq = frequency * 0.02;
        const phase = atom.phase || 0;
        const phaseOffset = (atom.id || 0) * 0.5;

        return {
            x: Math.sin(time * freq + phase + phaseOffset) * amp,
            y: Math.cos(time * freq * 0.7 + phase) * amp * 0.7,
            z: Math.sin(time * freq * 1.1 + phase) * amp * 0.5
        };
    },

    updateAtomPositions(atoms, time, temperature, amplitude, frequency) {
        return atoms.map(atom => {
            const offset = this.calculateVibrationOffset(atom, time, frequency, amplitude, temperature);
            return {
                ...atom,
                x: atom.baseX + offset.x,
                y: atom.baseY + offset.y,
                z: atom.baseZ + offset.z,
                vx: offset.x - (atom.prevOffsetX || 0),
                vy: offset.y - (atom.prevOffsetY || 0),
                vz: offset.z - (atom.prevOffsetZ || 0),
                prevOffsetX: offset.x,
                prevOffsetY: offset.y,
                prevOffsetZ: offset.z
            };
        });
    },

    calculateBondPositions(atoms, bonds) {
        return bonds.map(bond => {
            const atom1 = atoms[bond[0]];
            const atom2 = atoms[bond[1]];
            const bondOrder = bond[2] || 1;
            return { atom1, atom2, bondOrder };
        });
    },

    project3D(x, y, z, centerX, centerY, fov = 500) {
        const scale = fov / (fov + z);
        return {
            x: centerX + x * scale,
            y: centerY + y * scale,
            scale
        };
    },

    shouldAnimate(temperature, amplitude, frequency) {
        return temperature > 0 && amplitude > 0 && frequency > 0;
    },

    calculateKineticEnergy(atoms) {
        let totalEnergy = 0;
        atoms.forEach(atom => {
            const speedSq = (atom.vx || 0) ** 2 + (atom.vy || 0) ** 2 + (atom.vz || 0) ** 2;
            totalEnergy += 0.5 * (atom.mass || 1) * speedSq;
        });
        return totalEnergy;
    },

    getMoleculeTemplate(formula) {
        const templates = {
            'H2O': {
                atoms: [
                    { id: 0, element: 'O', baseX: 0, baseY: 0, baseZ: 0, mass: 16, color: '#FF0D0D', radius: 17 },
                    { id: 1, element: 'H', baseX: -50, baseY: 35, baseZ: 0, mass: 1, color: '#FFFFFF', radius: 12, phase: 0 },
                    { id: 2, element: 'H', baseX: 50, baseY: 35, baseZ: 0, mass: 1, color: '#FFFFFF', radius: 12, phase: 0.5 }
                ],
                bonds: [[0, 1, 1], [0, 2, 1]]
            },
            'CO2': {
                atoms: [
                    { id: 0, element: 'C', baseX: 0, baseY: 0, baseZ: 0, mass: 12, color: '#505050', radius: 20 },
                    { id: 1, element: 'O', baseX: -70, baseY: 0, baseZ: 0, mass: 16, color: '#FF0D0D', radius: 17, phase: 0 },
                    { id: 2, element: 'O', baseX: 70, baseY: 0, baseZ: 0, mass: 16, color: '#FF0D0D', radius: 17, phase: Math.PI }
                ],
                bonds: [[0, 1, 2], [0, 2, 2]]
            },
            'CH4': {
                atoms: [
                    { id: 0, element: 'C', baseX: 0, baseY: 0, baseZ: 0, mass: 12, color: '#505050', radius: 20 },
                    { id: 1, element: 'H', baseX: -45, baseY: -45, baseZ: -45, mass: 1, color: '#FFFFFF', radius: 12, phase: 0 },
                    { id: 2, element: 'H', baseX: 45, baseY: -45, baseZ: 45, mass: 1, color: '#FFFFFF', radius: 12, phase: 0.5 },
                    { id: 3, element: 'H', baseX: -45, baseY: 45, baseZ: 45, mass: 1, color: '#FFFFFF', radius: 12, phase: 1 },
                    { id: 4, element: 'H', baseX: 45, baseY: 45, baseZ: -45, mass: 1, color: '#FFFFFF', radius: 12, phase: 1.5 }
                ],
                bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]]
            },
            'NH3': {
                atoms: [
                    { id: 0, element: 'N', baseX: 0, baseY: -20, baseZ: 0, mass: 14, color: '#3050F8', radius: 18 },
                    { id: 1, element: 'H', baseX: -50, baseY: 30, baseZ: 0, mass: 1, color: '#FFFFFF', radius: 12, phase: 0 },
                    { id: 2, element: 'H', baseX: 50, baseY: 30, baseZ: 0, mass: 1, color: '#FFFFFF', radius: 12, phase: 0.7 },
                    { id: 3, element: 'H', baseX: 0, baseY: 30, baseZ: 50, mass: 1, color: '#FFFFFF', radius: 12, phase: 1.4 }
                ],
                bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1]]
            },
            'O2': {
                atoms: [
                    { id: 0, element: 'O', baseX: -40, baseY: 0, baseZ: 0, mass: 16, color: '#FF0D0D', radius: 17, phase: 0 },
                    { id: 1, element: 'O', baseX: 40, baseY: 0, baseZ: 0, mass: 16, color: '#FF0D0D', radius: 17, phase: Math.PI }
                ],
                bonds: [[0, 1, 2]]
            },
            'N2': {
                atoms: [
                    { id: 0, element: 'N', baseX: -40, baseY: 0, baseZ: 0, mass: 14, color: '#3050F8', radius: 18, phase: 0 },
                    { id: 1, element: 'N', baseX: 40, baseY: 0, baseZ: 0, mass: 14, color: '#3050F8', radius: 18, phase: Math.PI }
                ],
                bonds: [[0, 1, 3]]
            },
            'H2': {
                atoms: [
                    { id: 0, element: 'H', baseX: -35, baseY: 0, baseZ: 0, mass: 1, color: '#FFFFFF', radius: 12, phase: 0 },
                    { id: 1, element: 'H', baseX: 35, baseY: 0, baseZ: 0, mass: 1, color: '#FFFFFF', radius: 12, phase: Math.PI }
                ],
                bonds: [[0, 1, 1]]
            }
        };
        return templates[formula];
    },

    getValidFormulas() {
        return ['H2O', 'CO2', 'CH4', 'NH3', 'O2', 'N2', 'H2'];
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = PhysicsEngine;
}
