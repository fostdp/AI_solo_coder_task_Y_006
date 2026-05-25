/**
 * Canvas渲染抽象层 - 策略模式
 * 提供可替换的渲染策略，支持多种展示模式
 */

class MoleculeRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.centerX = canvas.width / 2;
        this.centerY = canvas.height / 2;
        this.renderStrategy = 'ballstick';
        this.showLabels = true;
    }

    setRenderStrategy(strategy) {
        this.renderStrategy = strategy;
    }

    setShowLabels(show) {
        this.showLabels = show;
    }

    render(atoms, bonds, projectedAtoms) {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        if (atoms.length === 0) {
            this.drawPlaceholder();
            return;
        }

        const drawables = this.prepareDrawables(projectedAtoms, bonds);
        drawables.sort((a, b) => a.z - b.z);
        this.drawAll(drawables);
    }

    prepareDrawables(projectedAtoms, bonds) {
        const drawables = [];

        bonds.forEach(bond => {
            const p1 = projectedAtoms[bond[0]];
            const p2 = projectedAtoms[bond[1]];
            const avgZ = (p1.z + p2.z) / 2;
            drawables.push({
                type: 'bond',
                p1, p2, z: avgZ,
                bondOrder: bond[2] || 1,
                color1: p1.color,
                color2: p2.color
            });
        });

        projectedAtoms.forEach((atom, i) => {
            drawables.push({
                type: 'atom',
                atom,
                z: atom.z,
                label: atom.element
            });
        });

        return drawables;
    }

    drawAll(drawables) {
        drawables.forEach(item => {
            if (item.type === 'bond') {
                this.drawBond(item);
            } else {
                this.drawAtom(item);
            }
        });
    }

    drawBond(item) {
        const { p1, p2, bondOrder, color1, color2 } = item;

        switch (this.renderStrategy) {
            case 'wireframe':
                this.drawWireframeBond(p1, p2);
                break;
            case 'spacefill':
                break;
            case 'ballstick':
            default:
                this.drawBallStickBond(p1, p2, bondOrder, color1, color2);
        }
    }

    drawBallStickBond(p1, p2, bondOrder, color1, color2) {
        if (bondOrder === 1) {
            this.drawSingleBond(p1, p2, color1, color2);
        } else if (bondOrder === 2) {
            this.drawDoubleBond(p1, p2, color1, color2);
        } else if (bondOrder === 3) {
            this.drawTripleBond(p1, p2, color1, color2);
        }
    }

    drawWireframeBond(p1, p2) {
        this.ctx.beginPath();
        this.ctx.moveTo(p1.x, p1.y);
        this.ctx.lineTo(p2.x, p2.y);
        this.ctx.strokeStyle = '#00ffff';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([5, 5]);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }

    drawSingleBond(p1, p2, color1, color2) {
        const gradient = this.ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
        gradient.addColorStop(0, color1);
        gradient.addColorStop(1, color2);

        this.ctx.beginPath();
        this.ctx.moveTo(p1.x, p1.y);
        this.ctx.lineTo(p2.x, p2.y);
        this.ctx.strokeStyle = gradient;
        this.ctx.lineWidth = 6;
        this.ctx.lineCap = 'round';
        this.ctx.stroke();
    }

    drawDoubleBond(p1, p2, color1, color2) {
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const len = Math.sqrt(dx * dx + dy * dy);
        const perpX = -dy / len * 5;
        const perpY = dx / len * 5;

        for (let offset of [-1, 1]) {
            const gradient = this.ctx.createLinearGradient(
                p1.x + perpX * offset, p1.y + perpY * offset,
                p2.x + perpX * offset, p2.y + perpY * offset
            );
            gradient.addColorStop(0, color1);
            gradient.addColorStop(1, color2);

            this.ctx.beginPath();
            this.ctx.moveTo(p1.x + perpX * offset, p1.y + perpY * offset);
            this.ctx.lineTo(p2.x + perpX * offset, p2.y + perpY * offset);
            this.ctx.strokeStyle = gradient;
            this.ctx.lineWidth = 4;
            this.ctx.lineCap = 'round';
            this.ctx.stroke();
        }
    }

    drawTripleBond(p1, p2, color1, color2) {
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const len = Math.sqrt(dx * dx + dy * dy);
        const perpX = -dy / len * 5;
        const perpY = dx / len * 5;

        for (let offset of [-1.5, 0, 1.5]) {
            const gradient = this.ctx.createLinearGradient(
                p1.x + perpX * offset, p1.y + perpY * offset,
                p2.x + perpX * offset, p2.y + perpY * offset
            );
            gradient.addColorStop(0, color1);
            gradient.addColorStop(1, color2);

            this.ctx.beginPath();
            this.ctx.moveTo(p1.x + perpX * offset, p1.y + perpY * offset);
            this.ctx.lineTo(p2.x + perpX * offset, p2.y + perpY * offset);
            this.ctx.strokeStyle = gradient;
            this.ctx.lineWidth = 3;
            this.ctx.lineCap = 'round';
            this.ctx.stroke();
        }
    }

    drawAtom(item) {
        const { atom, label } = item;

        switch (this.renderStrategy) {
            case 'wireframe':
                this.drawWireframeAtom(atom);
                break;
            case 'spacefill':
                this.drawSpacefillAtom(atom);
                break;
            case 'ballstick':
            default:
                this.drawBallStickAtom(atom, label);
        }
    }

    drawBallStickAtom(atom, label) {
        const radius = atom.radius * atom.scale;
        const gradient = this.ctx.createRadialGradient(
            atom.x - radius * 0.3, atom.y - radius * 0.3, 0,
            atom.x, atom.y, radius
        );
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(0.3, atom.color);
        gradient.addColorStop(1, this.darkenColor(atom.color, 0.5));

        this.ctx.beginPath();
        this.ctx.arc(atom.x, atom.y, radius, 0, Math.PI * 2);
        this.ctx.fillStyle = gradient;
        this.ctx.fill();

        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();

        if (this.showLabels && radius > 10) {
            this.ctx.fillStyle = '#000';
            this.ctx.font = `bold ${Math.max(10, radius * 0.6)}px Arial`;
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(label, atom.x, atom.y);
        }
    }

    drawWireframeAtom(atom) {
        const radius = atom.radius * atom.scale;
        this.ctx.beginPath();
        this.ctx.arc(atom.x, atom.y, radius, 0, Math.PI * 2);
        this.ctx.strokeStyle = '#00ffff';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();

        this.ctx.beginPath();
        this.ctx.arc(atom.x, atom.y, radius * 0.5, 0, Math.PI * 2);
        this.ctx.stroke();
    }

    drawSpacefillAtom(atom) {
        const radius = atom.radius * atom.scale * 1.5;
        const gradient = this.ctx.createRadialGradient(
            atom.x - radius * 0.2, atom.y - radius * 0.2, 0,
            atom.x, atom.y, radius
        );
        gradient.addColorStop(0, 'rgba(255,255,255,0.9)');
        gradient.addColorStop(0.4, atom.color);
        gradient.addColorStop(1, this.darkenColor(atom.color, 0.3));

        this.ctx.beginPath();
        this.ctx.arc(atom.x, atom.y, radius, 0, Math.PI * 2);
        this.ctx.fillStyle = gradient;
        this.ctx.fill();
    }

    darkenColor(color, factor) {
        const hex = color.replace('#', '');
        const r = Math.floor(parseInt(hex.substr(0, 2), 16) * factor);
        const g = Math.floor(parseInt(hex.substr(2, 2), 16) * factor);
        const b = Math.floor(parseInt(hex.substr(4, 2), 16) * factor);
        return `rgb(${r}, ${g}, ${b})`;
    }

    drawPlaceholder() {
        this.ctx.fillStyle = '#888';
        this.ctx.font = '20px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('请输入分子式并点击"可视化分子"', this.centerX, this.centerY);
        this.ctx.font = '14px Arial';
        this.ctx.fillStyle = '#666';
        this.ctx.fillText('支持: H2O, CO2, CH4, NH3, O2, N2, H2', this.centerX, this.centerY + 35);
    }

    projectAllAtoms(atoms, fov = 500) {
        return atoms.map(atom => {
            const scale = fov / (fov + atom.z);
            return {
                ...atom,
                x: this.centerX + atom.x * scale,
                y: this.centerY + atom.y * scale,
                scale
            };
        });
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = MoleculeRenderer;
}
