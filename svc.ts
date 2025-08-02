import express from 'express';
import router from './src/routes';

const app = express();

app.use(express.json());
app.use(router);

app.set('port', process.env.SVC_PORT || 3000);

app.listen(app.get('port'), '0.0.0.0', () => {
  console.log('🫐  AilyServer on 가나 Port :', app.get('port'));
});

