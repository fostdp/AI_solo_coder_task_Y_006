/**
 * 分子振动可视化主控制器
 * 整合物理引擎、渲染器和UI交互
 * 
 * 架构: MVC模式
 * - Model: PhysicsEngine (纯函数、无状态)
 * - View: MoleculeRenderer (渲染策略模式)
 * - Controller: MoleculeApp (状态管理、事件处理)
 */

class MoleculeApp {
    constructor() {
        this.physics = PhysicsEngine;
        this.renderer = null;
        
        this.state = {
            atoms: [],
            bonds: [],
            temperature: 300,
            amplitude: 1.0,
            frequency: 1.0,
            time: 0,
            currentFormula: '',
            isAnimating: false
        };
        
        this.animationId = null;
        
        this.init();
    }

    init() {
        const canvas = document.getElementById('moleculeCanvas');
        this.renderer = new MoleculeRenderer(canvas);
        
        this.setupEventListeners();
        this.loadMolecules();
        this.render();
        this.startAnimation();
    }

    setupEventListeners() {
        document.getElementById('visualizeBtn').addEventListener('click', () => {
            const formula = document.getElementById('formulaInput').value.trim();
            this.loadMolecule(formula);
        });

        document.getElementById('saveBtn').addEventListener('click', () => {
            this.saveMolecule();
        });

        document.getElementById('tempSlider').addEventListener('input', (e) => {
            this.state.temperature = parseFloat(e.target.value);
            document.getElementById('tempValue').textContent = this.state.temperature;
            this.checkAnimationState();
        });

        document.getElementById('ampSlider').addEventListener('input', (e) => {
            this.state.amplitude = parseFloat(e.target.value);
            document.getElementById('ampValue').textContent = this.state.amplitude.toFixed(1);
            this.checkAnimationState();
        });

        document.getElementById('freqSlider').addEventListener('input', (e) => {
            this.state.frequency = parseFloat(e.target.value);
            document.getElementById('freqValue').textContent = this.state.frequency.toFixed(1);
            this.checkAnimationState();
        });

        document.getElementById('formulaInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const formula = document.getElementById('formulaInput').value.trim();
                this.loadMolecule(formula);
            }
        });

        document.getElementById('showLabels').addEventListener('change', (e) => {
            this.renderer.setShowLabels(e.target.checked);
            this.render();
        });

        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.renderer.setRenderStrategy(btn.dataset.mode);
                this.render();
            });
        });
    }

    checkAnimationState() {
        const shouldAnimate = this.physics.shouldAnimate(
            this.state.temperature,
            this.state.amplitude,
            this.state.frequency
        );

        if (shouldAnimate && !this.state.isAnimating) {
            this.startAnimation();
            console.log('✅ 动画已恢复');
        } else if (!shouldAnimate && this.state.isAnimating) {
            this.stopAnimation();
            console.log('⏸️ 动画已暂停');
        }
    }

    loadMolecule(formula) {
        const template = this.physics.getMoleculeTemplate(formula);
        if (!template) {
            alert(`不支持的分子式！支持: ${this.physics.getValidFormulas().join(', ')}`);
            return;
        }

        this.state.currentFormula = formula;
        this.state.atoms = [...template.atoms];
        this.state.bonds = [...template.bonds];
        this.state.time = 0;
        
        this.render();
        this.checkAnimationState();
        console.log(`🧪 已加载分子: ${formula}`);
    }

    startAnimation() {
        if (this.state.isAnimating) return;
        this.state.isAnimating = true;
        this.animate();
    }

    stopAnimation() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        this.state.isAnimating = false;
    }

    animate() {
        if (!this.state.isAnimating) return;

        this.state.atoms = this.physics.updateAtomPositions(
            this.state.atoms,
            this.state.time,
            this.state.temperature,
            this.state.amplitude,
            this.state.frequency
        );

        const energy = this.physics.calculateKineticEnergy(this.state.atoms);
        document.getElementById('kineticEnergy').textContent = energy.toFixed(2);

        this.render();
        this.state.time++;

        this.animationId = requestAnimationFrame(() => this.animate());
    }

    render() {
        const projectedAtoms = this.renderer.projectAllAtoms(this.state.atoms);
        this.renderer.render(this.state.atoms, this.state.bonds, projectedAtoms);
    }

    async saveMolecule() {
        if (!this.state.currentFormula) {
            alert('请先加载一个分子！');
            return;
        }

        const data = {
            formula: this.state.currentFormula,
            temperature: this.state.temperature,
            amplitude: this.state.amplitude,
            frequency: this.state.frequency
        };

        try {
            const response = await fetch('/api/molecules', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                alert('保存成功！');
                this.loadMolecules();
            } else {
                const error = await response.json();
                alert('保存失败: ' + (error.error || '未知错误'));
            }
        } catch (error) {
            console.error('保存失败:', error);
            alert('保存失败: 网络错误');
        }
    }

    async loadMolecules() {
        try {
            const response = await fetch('/api/molecules');
            const molecules = await response.json();
            
            const listEl = document.getElementById('moleculeList');
            if (molecules.length === 0) {
                listEl.innerHTML = '<div style="text-align: center; color: #888; padding: 20px;">暂无保存的分子</div>';
                return;
            }

            listEl.innerHTML = molecules.map(mol => `
                <div class="molecule-item" data-id="${mol.id}" data-formula="${mol.formula}"
                     data-temp="${mol.temperature}" data-amp="${mol.amplitude}" data-freq="${mol.frequency}">
                    <div class="formula">${mol.formula}</div>
                    <div class="params">
                        温度: ${mol.temperature}K | 幅度: ${mol.amplitude} | 频率: ${mol.frequency}
                    </div>
                </div>
            `).join('');

            listEl.querySelectorAll('.molecule-item').forEach(item => {
                item.addEventListener('click', () => {
                    const formula = item.dataset.formula;
                    document.getElementById('formulaInput').value = formula;

                    this.state.temperature = parseFloat(item.dataset.temp);
                    this.state.amplitude = parseFloat(item.dataset.amp);
                    this.state.frequency = parseFloat(item.dataset.freq);

                    document.getElementById('tempSlider').value = this.state.temperature;
                    document.getElementById('tempValue').textContent = this.state.temperature;
                    document.getElementById('ampSlider').value = this.state.amplitude;
                    document.getElementById('ampValue').textContent = this.state.amplitude.toFixed(1);
                    document.getElementById('freqSlider').value = this.state.frequency;
                    document.getElementById('freqValue').textContent = this.state.frequency.toFixed(1);

                    this.loadMolecule(formula);
                });
            });
        } catch (error) {
            console.error('加载失败:', error);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.moleculeApp = new MoleculeApp();
    console.log('🚀 分子振动可视化应用已启动');
    console.log('📁 架构: PhysicsEngine (纯函数) + MoleculeRenderer (策略模式) + MoleculeApp (控制器)');
});
