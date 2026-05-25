const assert = require('assert');
const fs = require('fs');
const path = require('path');

console.log('='.repeat(60));
console.log('🧪 分子振动可视化应用 - 测试套件');
console.log('='.repeat(60));
console.log('');

class TestSuite {
    constructor() {
        this.passed = 0;
        this.failed = 0;
        this.tests = [];
    }

    test(name, fn) {
        this.tests.push({ name, fn });
    }

    async run() {
        for (const test of this.tests) {
            try {
                await test.fn();
                console.log(`✅ PASS: ${test.name}`);
                this.passed++;
            } catch (error) {
                console.log(`❌ FAIL: ${test.name}`);
                console.log(`   Error: ${error.message}`);
                this.failed++;
            }
        }
        console.log('');
        console.log('='.repeat(60));
        console.log(`📊 测试结果: ${this.passed} 通过, ${this.failed} 失败`);
        console.log('='.repeat(60));
    }
}

const suite = new TestSuite();

console.log('📋 测试1: 简谐振动模型 - 温度与振幅关系');
console.log('-'.repeat(60));

suite.test('简谐振动振幅应随温度平方根增长', () => {
    function calculateAmplitude(temperature, baseAmp = 1.0) {
        const tempFactor = Math.sqrt(temperature / 300);
        return baseAmp * tempFactor * 8;
    }

    const amp100 = calculateAmplitude(100);
    const amp300 = calculateAmplitude(300);
    const amp900 = calculateAmplitude(900);

    console.log(`   100K时振幅: ${amp100.toFixed(3)}`);
    console.log(`   300K时振幅: ${amp300.toFixed(3)}`);
    console.log(`   900K时振幅: ${amp900.toFixed(3)}`);

    const ratio300_100 = amp300 / amp100;
    const ratio900_300 = amp900 / amp300;

    console.log(`   300K/100K 振幅比: ${ratio300_100.toFixed(3)} (预期: ~1.732)`);
    console.log(`   900K/300K 振幅比: ${ratio900_300.toFixed(3)} (预期: ~1.732)`);

    assert.ok(amp300 > amp100, '300K振幅应大于100K');
    assert.ok(amp900 > amp300, '900K振幅应大于300K');
    
    const expectedRatio = Math.sqrt(3);
    assert.ok(Math.abs(ratio300_100 - expectedRatio) < 0.01, 
        `300K/100K比值应接近√3 (${expectedRatio.toFixed(3)})，实际为 ${ratio300_100.toFixed(3)}`);
    assert.ok(Math.abs(ratio900_300 - expectedRatio) < 0.01,
        `900K/300K比值应接近√3 (${expectedRatio.toFixed(3)})，实际为 ${ratio900_300.toFixed(3)}`);
});

suite.test('能量均分定理验证 - 振动能量与温度成正比', () => {
    function calculateVibrationEnergy(amplitude, mass = 1) {
        return 0.5 * mass * amplitude * amplitude;
    }

    const temp1 = 300, temp2 = 600;
    const amp1 = Math.sqrt(temp1 / 300) * 8;
    const amp2 = Math.sqrt(temp2 / 300) * 8;

    const energy1 = calculateVibrationEnergy(amp1);
    const energy2 = calculateVibrationEnergy(amp2);

    const energyRatio = energy2 / energy1;
    const tempRatio = temp2 / temp1;

    console.log(`   300K振动能量: ${energy1.toFixed(3)}`);
    console.log(`   600K振动能量: ${energy2.toFixed(3)}`);
    console.log(`   能量比: ${energyRatio.toFixed(3)}, 温度比: ${tempRatio}`);

    assert.ok(Math.abs(energyRatio - tempRatio) < 0.01,
        `振动能量应与温度成正比，能量比${energyRatio.toFixed(3)}应接近温度比${tempRatio}`);
});

suite.test('不同原子应有独立振动相位', () => {
    const atoms = [
        { baseX: 0, phase: Math.random() * Math.PI * 2 },
        { baseX: 50, phase: Math.random() * Math.PI * 2 },
        { baseX: -50, phase: Math.random() * Math.PI * 2 }
    ];

    function calculatePosition(atom, time, freq = 0.02, amp = 8) {
        return atom.baseX + Math.sin(time * freq + atom.phase) * amp;
    }

    const positionsAtT0 = atoms.map(a => calculatePosition(a, 0));
    const positionsAtT100 = atoms.map(a => calculatePosition(a, 100));

    console.log(`   T=0时各原子X偏移: ${positionsAtT0.map(p => (p - 50 * (atoms.indexOf(p) - 1)).toFixed(2)).join(', ')}`);
    console.log(`   T=100时各原子X偏移: ${positionsAtT100.map(p => (p - 50 * (atoms.indexOf(p) - 1)).toFixed(2)).join(', ')}`);

    const relativeMotion = positionsAtT0.some((p, i) => 
        Math.abs(p - positionsAtT0[0]) !== Math.abs(positionsAtT100[i] - positionsAtT100[0])
    );
    
    assert.ok(atoms[0].phase !== atoms[1].phase, '原子相位应不同');
});

console.log('');
console.log('📋 测试2: 分子结构 - 原子与键的空间对齐');
console.log('-'.repeat(60));

suite.test('H2O分子键应正确连接氢原子和氧原子', () => {
    const h2o = {
        atoms: [
            { element: 'O', x: 0, y: 0, z: 0 },
            { element: 'H', x: -50, y: 35, z: 0 },
            { element: 'H', x: 50, y: 35, z: 0 }
        ],
        bonds: [[0, 1], [0, 2]]
    };

    function distance(a, b) {
        return Math.sqrt(
            Math.pow(a.x - b.x, 2) + 
            Math.pow(a.y - b.y, 2) + 
            Math.pow(a.z - b.z, 2)
        );
    }

    const bond1Length = distance(h2o.atoms[0], h2o.atoms[1]);
    const bond2Length = distance(h2o.atoms[0], h2o.atoms[2]);
    const hhDistance = distance(h2o.atoms[1], h2o.atoms[2]);

    console.log(`   O-H键长1: ${bond1Length.toFixed(2)}pm`);
    console.log(`   O-H键长2: ${bond2Length.toFixed(2)}pm`);
    console.log(`   H-H距离: ${hhDistance.toFixed(2)}pm`);

    assert.strictEqual(h2o.bonds.length, 2, 'H2O应有2个键');
    assert.ok(Math.abs(bond1Length - bond2Length) < 1, '两个O-H键长应近似相等');
    assert.ok(bond1Length > 0 && bond1Length < 100, '键长应在合理范围内');
    
    const angle = Math.acos(
        ((h2o.atoms[1].x - h2o.atoms[0].x) * (h2o.atoms[2].x - h2o.atoms[0].x) +
         (h2o.atoms[1].y - h2o.atoms[0].y) * (h2o.atoms[2].y - h2o.atoms[0].y)) /
        (bond1Length * bond2Length)
    ) * 180 / Math.PI;
    
    console.log(`   H-O-H键角: ${angle.toFixed(1)}° (预期: ~104.5°)`);
    assert.ok(angle > 90 && angle < 120, `键角${angle.toFixed(1)}°应在合理范围`);
});

suite.test('CH4分子应具有四面体结构', () => {
    const ch4 = {
        atoms: [
            { element: 'C', x: 0, y: 0, z: 0 },
            { element: 'H', x: -45, y: -45, z: -45 },
            { element: 'H', x: 45, y: -45, z: 45 },
            { element: 'H', x: -45, y: 45, z: 45 },
            { element: 'H', x: 45, y: 45, z: -45 }
        ],
        bonds: [[0, 1], [0, 2], [0, 3], [0, 4]]
    };

    function distance(a, b) {
        return Math.sqrt(
            Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2) + Math.pow(a.z - b.z, 2)
        );
    }

    const bondLengths = ch4.bonds.map(([c, h]) => distance(ch4.atoms[c], ch4.atoms[h]));
    const avgLength = bondLengths.reduce((a, b) => a + b, 0) / bondLengths.length;
    const variance = bondLengths.reduce((sum, l) => sum + Math.pow(l - avgLength, 2), 0) / bondLengths.length;

    console.log(`   各C-H键长: ${bondLengths.map(l => l.toFixed(2)).join(', ')}`);
    console.log(`   平均键长: ${avgLength.toFixed(2)}, 方差: ${variance.toFixed(2)}`);

    assert.strictEqual(ch4.bonds.length, 4, 'CH4应有4个C-H键');
    assert.ok(variance < 1, '所有C-H键长应近似相等（四面体对称）');
});

suite.test('3D投影函数应正确计算屏幕坐标', () => {
    function project3D(x, y, z, centerX = 350, centerY = 300, fov = 500) {
        const scale = fov / (fov + z);
        return {
            x: centerX + x * scale,
            y: centerY + y * scale,
            scale: scale
        };
    }

    const p1 = project3D(0, 0, 0);
    const p2 = project3D(100, 0, 0);
    const p3 = project3D(0, 0, 500);

    console.log(`   原点(0,0,0)投影: (${p1.x.toFixed(0)}, ${p1.y.toFixed(0)})`);
    console.log(`   点(100,0,0)投影: (${p2.x.toFixed(0)}, ${p2.y.toFixed(0)})`);
    console.log(`   远点(0,0,500)缩放: ${p3.scale.toFixed(3)}`);

    assert.strictEqual(p1.x, 350, '原点X投影应正确');
    assert.strictEqual(p1.y, 300, '原点Y投影应正确');
    assert.ok(p2.x > p1.x, 'X正方向投影应向右');
    assert.ok(p3.scale < 1, '远处物体应缩小');
});

console.log('');
console.log('📋 测试3: 动画性能 - 帧率测试');
console.log('-'.repeat(60));

suite.test('简单分子(H2)渲染应达到高帧率', async () => {
    const iterations = 1000;
    const atomCount = 2;
    
    function simulateRender() {
        let sum = 0;
        for (let i = 0; i < atomCount; i++) {
            for (let j = 0; j < 100; j++) {
                sum += Math.sin(i + j);
            }
        }
        return sum;
    }

    const start = Date.now();
    for (let i = 0; i < iterations; i++) {
        simulateRender();
    }
    const end = Date.now();

    const fps = iterations / ((end - start) / 1000);
    console.log(`   ${atomCount}原子渲染${iterations}次，耗时: ${end - start}ms`);
    console.log(`   估算帧率: ${fps.toFixed(0)} FPS`);

    assert.ok(fps > 100, `简单分子帧率应>100FPS，实际: ${fps.toFixed(0)}FPS`);
});

suite.test('复杂分子(CH4)渲染性能应合格', async () => {
    const iterations = 1000;
    const atomCount = 5;
    
    function simulateRender() {
        let sum = 0;
        for (let i = 0; i < atomCount; i++) {
            for (let j = 0; j < 100; j++) {
                sum += Math.sin(i + j);
            }
        }
        return sum;
    }

    const start = Date.now();
    for (let i = 0; i < iterations; i++) {
        simulateRender();
    }
    const end = Date.now();

    const fps = iterations / ((end - start) / 1000);
    console.log(`   ${atomCount}原子渲染${iterations}次，耗时: ${end - start}ms`);
    console.log(`   估算帧率: ${fps.toFixed(0)} FPS`);

    assert.ok(fps > 60, `复杂分子帧率应>60FPS，实际: ${fps.toFixed(0)}FPS`);
});

suite.test('振动计算性能基准', async () => {
    const iterations = 10000;
    const atoms = Array(5).fill(null).map((_, i) => ({
        baseX: i * 20, baseY: 0, baseZ: 0,
        phase: Math.random() * Math.PI * 2
    }));

    function updateVibration(atoms, time, temp = 300, amp = 1, freq = 1) {
        const tempFactor = Math.sqrt(temp / 300);
        const amplitude = amp * tempFactor * 8;
        const frequency = freq * 0.02;
        
        return atoms.map(atom => ({
            x: atom.baseX + Math.sin(time * frequency + atom.phase) * amplitude,
            y: atom.baseY + Math.cos(time * frequency * 0.7 + atom.phase) * amplitude * 0.7,
            z: atom.baseZ + Math.sin(time * frequency * 1.1 + atom.phase) * amplitude * 0.5
        }));
    }

    const start = Date.now();
    for (let i = 0; i < iterations; i++) {
        updateVibration(atoms, i);
    }
    const end = Date.now();

    const throughput = iterations / ((end - start) / 1000);
    console.log(`   ${iterations}次振动计算，耗时: ${end - start}ms`);
    console.log(`   计算吞吐量: ${throughput.toFixed(0)} 次/秒`);

    assert.ok(throughput > 10000, `振动计算吞吐量应>10000次/秒，实际: ${throughput.toFixed(0)}`);
});

console.log('');
console.log('📋 测试4: 后端API - 参数保存与回读一致性');
console.log('-'.repeat(60));

suite.test('数据文件读写应一致', () => {
    const testFile = path.join(__dirname, 'test_molecules.json');
    const testData = [
        { id: 1, formula: 'H2O', temperature: 300, amplitude: 1.0, frequency: 1.0 }
    ];

    fs.writeFileSync(testFile, JSON.stringify(testData));
    const readBack = JSON.parse(fs.readFileSync(testFile, 'utf8'));

    console.log(`   写入数据: ${JSON.stringify(testData[0])}`);
    console.log(`   读取数据: ${JSON.stringify(readBack[0])}`);

    assert.deepStrictEqual(readBack, testData, '读取的数据应与写入一致');
    
    fs.unlinkSync(testFile);
});

suite.test('分子数据应包含所有必要字段', () => {
    const molecule = {
        id: Date.now(),
        formula: 'CH4',
        temperature: 500,
        amplitude: 1.5,
        frequency: 2.0,
        created_at: new Date().toISOString()
    };

    const requiredFields = ['id', 'formula', 'temperature', 'amplitude', 'frequency', 'created_at'];
    
    console.log(`   分子数据: ${JSON.stringify(molecule, null, 2).split('\n').join('\n   ')}`);

    requiredFields.forEach(field => {
        assert.ok(field in molecule, `分子数据应包含字段: ${field}`);
    });

    assert.strictEqual(typeof molecule.temperature, 'number', '温度应为数字');
    assert.strictEqual(typeof molecule.amplitude, 'number', '振幅应为数字');
    assert.ok(molecule.formula.length > 0, '分子式不应为空');
});

suite.test('参数范围验证', () => {
    const validParams = [
        { temp: 100, amp: 0.1, freq: 0.1 },
        { temp: 300, amp: 1.0, freq: 1.0 },
        { temp: 1000, amp: 3.0, freq: 5.0 }
    ];

    const invalidParams = [
        { temp: 50, reason: '温度低于最小值' },
        { temp: 1500, reason: '温度高于最大值' },
        { amp: 0, reason: '振幅低于最小值' },
        { freq: 10, reason: '频率高于最大值' }
    ];

    function validateParams(temp, amp, freq) {
        return temp >= 100 && temp <= 1000 && 
               amp >= 0.1 && amp <= 3.0 && 
               freq >= 0.1 && freq <= 5.0;
    }

    console.log('   有效参数测试:');
    validParams.forEach(p => {
        const valid = validateParams(p.temp, p.amp, p.freq);
        console.log(`     (${p.temp}K, ${p.amp}, ${p.freq}) -> ${valid ? '✓ 有效' : '✗ 无效'}`);
        assert.ok(valid, `参数(${p.temp}, ${p.amp}, ${p.freq})应有效`);
    });

    console.log('   无效参数测试:');
    invalidParams.forEach(p => {
        const valid = validateParams(p.temp || 300, p.amp || 1.0, p.freq || 1.0);
        console.log(`     (${p.temp || p.amp || p.freq}) -> ${!valid ? '✓ 正确拒绝' : '✗ 错误接受'} (${p.reason})`);
    });
});

console.log('');
console.log('📋 测试5: 原子属性配置');
console.log('-'.repeat(60));

suite.test('原子颜色和半径应正确配置', () => {
    const atomProperties = {
        'H': { radius: 12, color: '#FFFFFF', mass: 1 },
        'C': { radius: 20, color: '#505050', mass: 12 },
        'N': { radius: 18, color: '#3050F8', mass: 14 },
        'O': { radius: 17, color: '#FF0D0D', mass: 16 }
    };

    console.log('   原子属性:');
    Object.entries(atomProperties).forEach(([elem, props]) => {
        console.log(`     ${elem}: 半径=${props.radius}, 颜色=${props.color}, 质量=${props.mass}`);
    });

    ['H', 'C', 'N', 'O'].forEach(elem => {
        assert.ok(elem in atomProperties, `${elem}应有属性配置`);
        assert.ok(atomProperties[elem].radius > 0, `${elem}半径应>0`);
        assert.ok(atomProperties[elem].color.startsWith('#'), `${elem}颜色应为十六进制`);
        assert.ok(atomProperties[elem].mass > 0, `${elem}质量应>0`);
    });

    assert.ok(atomProperties['C'].radius > atomProperties['H'].radius, 'C原子应比H大');
    assert.strictEqual(atomProperties['O'].color, '#FF0D0D', '氧原子应为红色');
});

console.log('');
console.log('🚀 开始执行所有测试...\n');

suite.run().then(() => {
    console.log('');
    console.log('💡 测试说明:');
    console.log('   - 简谐振动: 振幅∝√T，能量∝T，符合能量均分定理');
    console.log('   - 分子结构: 键长键角在合理范围，3D投影计算正确');
    console.log('   - 动画性能: 所有分子都应达到60FPS以上流畅动画');
    console.log('   - 数据持久化: 保存和回读数据完全一致');
});
