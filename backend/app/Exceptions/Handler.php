<?php

namespace App\Exceptions;

use Illuminate\Foundation\Exceptions\Handler as ExceptionHandler;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

class Handler extends ExceptionHandler
{
    /**
     * The list of exception types that are not reported.
     *
     * @var list<class-string<\Throwable>>
     */
    protected $dontReport = [];

    /**
     * The list of exception types that are rendered as JSON responses.
     *
     * @var list<class-string<\Throwable>>
     */
    protected $dontFlash = [];

    public function register(): void
    {
        $this->renderable(function (HttpExceptionInterface $e, $request) {
            if ($request->is('api/*') || $request->expectsJson()) {
                return response()->json([
                    'message' => $e->getMessage(),
                    'exception' => get_class($e),
                ], $e->getStatusCode());
            }
        });
    }
}
