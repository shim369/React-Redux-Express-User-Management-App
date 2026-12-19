import app from './app';
import { config } from './config';

app.listen(config.PORT, (error) => {
  if (error) throw error;
  console.log(`Server is running on port ${config.PORT}`);
});
