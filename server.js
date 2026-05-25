const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const staticPath = process.env.NODE_ENV === 'production' 
  ? path.join(__dirname, 'dist') 
  : path.join(__dirname, 'public');
app.use(express.static(staticPath));

const DATA_FILE = path.join(__dirname, 'molecules.json');

const VALID_FORMULAS = ['H2O', 'CO2', 'CH4', 'NH3', 'O2', 'N2', 'H2'];

function validateMoleculeData(data) {
    const errors = [];
    
    if (!data.formula) {
        errors.push('分子式不能为空');
    } else if (!VALID_FORMULAS.includes(data.formula)) {
        errors.push(`不支持的分子式: ${data.formula}，支持: ${VALID_FORMULAS.join(', ')}`);
    }
    
    if (data.temperature === undefined || data.temperature === null) {
        errors.push('温度参数缺失');
    } else if (typeof data.temperature !== 'number') {
        errors.push('温度必须是数字');
    } else if (data.temperature < 0 || data.temperature > 10000) {
        errors.push('温度应在0-10000K范围内');
    }
    
    if (data.amplitude === undefined || data.amplitude === null) {
        errors.push('振幅参数缺失');
    } else if (typeof data.amplitude !== 'number') {
        errors.push('振幅必须是数字');
    } else if (data.amplitude < 0 || data.amplitude > 10) {
        errors.push('振幅应在0-10范围内');
    }
    
    if (data.frequency === undefined || data.frequency === null) {
        errors.push('频率参数缺失');
    } else if (typeof data.frequency !== 'number') {
        errors.push('频率必须是数字');
    } else if (data.frequency < 0 || data.frequency > 100) {
        errors.push('频率应在0-100范围内');
    }
    
    return errors;
}

function readData() {
    try {
        if (fs.existsSync(DATA_FILE)) {
            const data = fs.readFileSync(DATA_FILE, 'utf8');
            return JSON.parse(data);
        }
    } catch (e) {
        console.error('Read data error:', e);
    }
    return [];
}

function writeData(data) {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
    } catch (e) {
        console.error('Write data error:', e);
    }
}

app.get('/api/molecules', (req, res) => {
    try {
        const molecules = readData();
        res.json(molecules.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/molecules', (req, res) => {
    try {
        const validationErrors = validateMoleculeData(req.body);
        if (validationErrors.length > 0) {
            console.log('❌ 参数校验失败:', validationErrors);
            return res.status(400).json({ error: validationErrors.join('; ') });
        }

        const { formula, temperature, amplitude, frequency } = req.body;
        const molecules = readData();
        const newMolecule = {
            id: Date.now(),
            formula,
            temperature,
            amplitude,
            frequency,
            created_at: new Date().toISOString()
        };
        molecules.push(newMolecule);
        writeData(molecules);
        console.log(`✅ 分子保存成功: ${formula}, T=${temperature}K`);
        res.json(newMolecule);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/molecules/:id', (req, res) => {
    try {
        const molecules = readData();
        const molecule = molecules.find(m => m.id == req.params.id);
        if (molecule) {
            res.json(molecule);
        } else {
            res.status(404).json({ error: 'Molecule not found' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/molecules/:id', (req, res) => {
    try {
        const molecules = readData();
        const index = molecules.findIndex(m => m.id == req.params.id);
        if (index !== -1) {
            molecules.splice(index, 1);
            writeData(molecules);
            res.json({ message: 'Molecule deleted' });
        } else {
            res.status(404).json({ error: 'Molecule not found' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/valid-formulas', (req, res) => {
    res.json({ validFormulas: VALID_FORMULAS });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`✅ 支持分子式校验: ${VALID_FORMULAS.join(', ')}`);
});
