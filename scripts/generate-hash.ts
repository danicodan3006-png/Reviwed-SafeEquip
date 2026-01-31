import bcrypt from 'bcryptjs';

async function generateHash() {
    const password = 'SafeEquip2026!';
    const hash = await bcrypt.hash(password, 12);

    console.log('Password:', password);
    console.log('Hash:', hash);
    console.log('\nCopy this hash to use in manual user creation');
}

generateHash();
