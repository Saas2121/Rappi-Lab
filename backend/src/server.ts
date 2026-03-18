import app from './app';

const PORT = process.env.PORT || 1234;

app.listen(PORT, () => {
  console.log(`\n🚀 Servidor corriendo en: http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/health\n`);
});

// Exportamos app para Vercel serverless
export default app;