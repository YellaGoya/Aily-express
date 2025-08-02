// // src/middlewares/errorHandler.ts
// import type {Request, Response} from 'express';

// export default function errorHandler(err: any, req: Request, res: Response) {
//   console.error(err);
//   res.status(err.status || 500).json({message: err.message || 'Internal Server Error'});
// }