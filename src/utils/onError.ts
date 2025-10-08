import { Request, Response, NextFunction, Errback } from "express"

const onError = (err: any, req: Request, res: Response, next: NextFunction) => {
    console.log(err)

    if (res) {
        const status = err.status || err.statusCode || 500
        const message =
            process.env.NODE_ENV === 'production' && status === 500
                ? 'Internal Server Error'
                : err.message || 'Something went wrong. Try again later';

        res.status(status).json({ error: message })
    }
}

export default onError