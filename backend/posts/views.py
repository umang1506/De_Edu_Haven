from django.db import models
from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
from .models import Post, Comment, Tag
from .serializers import PostSerializer, CommentSerializer, TagSerializer

class TagViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Tag.objects.all()
    serializer_class = TagSerializer
    permission_classes = [permissions.AllowAny]

class IsAuthorOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.author == request.user

class PostViewSet(viewsets.ModelViewSet):
    serializer_class = PostSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsAuthorOrReadOnly]

    def get_queryset(self):
        queryset = Post.objects.all().order_by('-created_at')
        search = self.request.query_params.get('search')
        tag = self.request.query_params.get('tag')
        
        if search:
            queryset = queryset.filter(
                models.Q(title__icontains=search) | 
                models.Q(body__icontains=search)
            )
        if tag:
            queryset = queryset.filter(tags__slug=tag)
            
        return queryset

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    @action(detail=True, methods=['get'])
    def comments(self, request, pk=None):
        post = self.get_object()
        comments = post.comments.all().order_by('-created_at')
        serializer = CommentSerializer(comments, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def upvote(self, request, pk=None):
        return self._vote(request, pk, 1)

    @action(detail=True, methods=['post'])
    def downvote(self, request, pk=None):
        return self._vote(request, pk, -1)

    def _vote(self, request, pk, vote_type):
        from .models import Vote
        post = self.get_object()
        vote, created = Vote.objects.get_or_create(
            user=request.user, 
            post=post,
            defaults={'vote_type': vote_type}
        )
        if not created:
            if vote.vote_type == vote_type:
                vote.delete()
            else:
                vote.vote_type = vote_type
                vote.save()
        
        return Response({'vote_score': post.vote_score})

class CommentViewSet(viewsets.ModelViewSet):
    queryset = Comment.objects.all().order_by('-created_at')
    serializer_class = CommentSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsAuthorOrReadOnly]

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    @action(detail=True, methods=['post'])
    def upvote(self, request, pk=None):
        return self._vote(request, pk, 1)

    @action(detail=True, methods=['post'])
    def downvote(self, request, pk=None):
        return self._vote(request, pk, -1)

    def _vote(self, request, pk, vote_type):
        from .models import Vote
        comment = self.get_object()
        vote, created = Vote.objects.get_or_create(
            user=request.user, 
            comment=comment,
            defaults={'vote_type': vote_type}
        )
        if not created:
            if vote.vote_type == vote_type:
                vote.delete()
            else:
                vote.vote_type = vote_type
                vote.save()
        
        return Response({'vote_score': comment.vote_score})
